import os
import json
import base64
import httpx
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel

from .voice import LayoutResponse

router = APIRouter(prefix="/intake", tags=["Intake"])

@router.post("/layout-from-pdf", response_model=LayoutResponse)
async def layout_from_pdf(file: UploadFile = File(...)):
    gemini_key = os.getenv("GEMINI_API_KEY")
    if not gemini_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not found")

    contents = await file.read()
    mime_type = file.content_type or "application/pdf"
    
    b64_data = base64.b64encode(contents).decode("utf-8")

    system_prompt = """
    You are an AI architect for a factory layout tool. The user has uploaded a layout diagram or factory map.
    You must output a JSON object with two fields:
    - `nodes`: A list of machine objects. Each object should have:
       - `id`: unique string like "u-comp1"
       - `name`: Human readable name
       - `typeLabel`: Broad category (e.g., "Utility / compressed air", "Process / thermal")
       - `label`: Short UI label
       - `sprite`: EXACTLY ONE OF: "beige", "blue", "cooler", "dryer", "tank". Pick the most appropriate visually.
       - `x`: Number between 50 and 600 representing the layout coordinate (Canvas is 700px wide).
       - `y`: Number between 50 and 650 representing the layout coordinate (Canvas is 720px tall).
    - `pipes`: A list of lists of strings, where each sublist contains two ids, e.g. `["u-comp1", "u-furnace1"]` representing a pipe from comp1 to furnace1.
    
    If the document contains physical coordinates or layout relationships, try to reflect their spatial arrangement in the `x` and `y` properties.
    Respond ONLY with valid JSON containing the keys "nodes" and "pipes". Do not include markdown formatting like ```json.
    """

    gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={gemini_key}"
    payload = {
        "contents": [{
            "parts": [
                {"text": system_prompt + "\n\nExtract the layout from this attached factory map document."},
                {
                    "inlineData": {
                        "mimeType": mime_type,
                        "data": b64_data
                    }
                }
            ]
        }]
    }

    async with httpx.AsyncClient() as client:
        try:
            gemini_res = await client.post(gemini_url, json=payload, timeout=60.0)
            if gemini_res.status_code != 200:
                raise Exception(f"HTTP {gemini_res.status_code}: {gemini_res.text}")
            
            gemini_data = gemini_res.json()
            llm_text = gemini_data["candidates"][0]["content"]["parts"][0]["text"].strip()
            
            if llm_text.startswith("```json"):
                llm_text = llm_text[7:-3].strip()
            elif llm_text.startswith("```"):
                llm_text = llm_text[3:-3].strip()
            
            layout_data = json.loads(llm_text)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Gemini LLM failed: {str(e)}")

    return LayoutResponse(
        nodes=layout_data.get("nodes", []),
        pipes=layout_data.get("pipes", [])
    )

