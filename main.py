from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import nlp_engine
import uvicorn

app = FastAPI()

# Frontend connectivity fix
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class JobText(BaseModel):
    text: str

@app.post("/api/analyze")
async def analyze_single(data: JobText):
    return nlp_engine.analyze_text(data.text)

@app.post("/api/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    contents = await file.read()
    return nlp_engine.process_uploaded_csv(contents)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)