# RAG Pipeline for Circular Advisor & Action Plan

## Overview
We will build a Retrieval-Augmented Generation (RAG) system to power the **Circular Advisor** (chatbot) and the **Action Plan** (task board). This allows the AI to give highly accurate, factory-specific advice and generate tasks based on your actual machine manuals, energy guidelines, and audit reports rather than just generic AI knowledge.

## What We Will Use
1. **Google Gemini API**: 
   - `text-embedding-004`: To convert document text into vector embeddings.
   - `gemini-3.5-flash`: To generate the final responses and structure action plan tasks.
2. **ChromaDB (or FAISS)**: A lightweight local vector database to store the embedded document chunks and perform fast similarity searches.
3. **PyMuPDF / PyPDF2**: To read and extract text from uploaded PDF documents.
4. **FastAPI**: To expose these capabilities as endpoints to the React frontend.

## How We Will Build It

### 1. Document Ingestion Pipeline
We will create a backend endpoint (e.g., `/api/v1/rag/ingest`) where you can upload documents (like the Chiller Manual, Energy Audit Guidelines, etc.).
- The system reads the text from the PDF.
- The text is broken down into smaller chunks (e.g., 500 words per chunk).
- Each chunk is passed to Gemini's embedding model to get a mathematical vector.
- These vectors are stored in the Vector DB (ChromaDB) alongside the original text.

### 2. Circular Advisor (RAG Chat)
When a user asks the Circular Advisor a question (e.g., "What is the maintenance schedule for Compressor 1?"):
- The question is converted into an embedding vector.
- We query the Vector DB for the top 3 most similar document chunks.
- We construct a prompt for Gemini that includes: *"Answer the user's question using ONLY the following context: [retrieved chunks]"*.
- Gemini responds with a highly accurate answer, citing the manual.

### 3. Action Plan Generation
When an issue is identified by the Circular Advisor (e.g., "Compressor needs filter replacement"), the user can click a button to add it to the Action Plan.
- A background prompt uses the RAG context to break down the task into actionable steps.
- It automatically creates a structured Kanban card (Title, Steps, Priority, Due Date).
- The card is saved to the Action Plan database.

## Next Steps to Start
1. Install backend dependencies: `pip install chromadb pypdf2 google-genai`
2. Create a `rag.py` router in the backend for the vector DB logic.
3. Hook up the Circular Advisor UI in `Advisor.tsx` to call our new `/ask` endpoint instead of the static mock data.
4. Add a "Generate Task" button in the chat that calls the Action Plan API.
