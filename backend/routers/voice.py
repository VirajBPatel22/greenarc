import json
import os
import httpx
from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List

router = APIRouter(prefix="/intake", tags=["Voice"])

class STTResponse(BaseModel):
    transcript: str

class LayoutRequest(BaseModel):
    transcript: str

class LayoutResponse(BaseModel):
    nodes: List[Dict[str, Any]]
    pipes: List[List[str]]

@router.post("/stt", response_model=STTResponse)
async def process_stt(audio: UploadFile = File(...)):
    sarvam_key = os.getenv("SARVAM_API_KEY")
    if not sarvam_key:
        raise HTTPException(status_code=500, detail="Missing Sarvam API Key")

    audio_content = await audio.read()
    
    async with httpx.AsyncClient() as client:
        # Sarvam doesn't like the ;codecs=opus part of the mime type, so we strip it.
        content_type = audio.content_type or "audio/webm"
        if ";" in content_type:
            content_type = content_type.split(";")[0]
            
        files = {"file": (audio.filename or "audio.webm", audio_content, content_type)}
        data = {"model": "saaras:v3", "language_code": "en-IN", "prompt": "Transcribe the following speech about factory machines and layout"}
        try:
            stt_res = await client.post(
                "https://api.sarvam.ai/speech-to-text-translate",
                headers={"api-subscription-key": sarvam_key},
                files=files,
                data=data,
                timeout=30.0
            )
            if stt_res.status_code != 200:
                raise Exception(f"HTTP {stt_res.status_code}: {stt_res.text}")
            transcript = stt_res.json().get("transcript", "")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Sarvam STT failed: {str(e)}")

    return STTResponse(transcript=transcript)

@router.post("/layout-from-text", response_model=LayoutResponse)
async def layout_from_text(req: LayoutRequest):
    gemini_key = os.getenv("GEMINI_API_KEY")
    if not gemini_key:
        raise HTTPException(status_code=500, detail="Missing Gemini API Key")

    system_prompt = """
    You are an AI architect for a factory layout tool. The user has spoken a layout description.
    You must output a JSON object with two fields:
    - `nodes`: A list of machine objects. Each object should have:
       - `id`: unique string like "u-comp1"
       - `name`: Human readable name
       - `type`: Either "electric" or "gas"
       - `label`: Short UI label
       - `sprite`: EXACTLY ONE OF: "beige", "blue", "cooler", "dryer", "tank". Pick the most appropriate visually.
       - `x`: Number between 50 and 600 representing the layout coordinate (Canvas is 700px wide).
       - `y`: Number between 50 and 650 representing the layout coordinate (Canvas is 720px tall).
    - `pipes`: A list of lists of strings, where each sublist contains two ids, e.g. `["u-comp1", "u-furnace1"]` representing a pipe from comp1 to furnace1.
    
    Make up reasonable grid (x, y) coordinates for them based on the description so they are spaced out nicely (e.g., separated by 100-200 units).
    
    Respond ONLY with valid JSON containing the keys "nodes" and "pipes". Do not include markdown formatting like ```json.
    """
    
    gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={gemini_key}"
    payload = {
        "contents": [{"parts": [{"text": system_prompt + "\n\nUser Description:\n" + req.transcript}]}]
    }
    
    async with httpx.AsyncClient() as client:
        try:
            gemini_res = await client.post(gemini_url, json=payload, timeout=30.0)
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
