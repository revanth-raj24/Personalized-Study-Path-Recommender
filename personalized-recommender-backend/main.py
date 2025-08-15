from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel
import os
from dotenv import load_dotenv
from typing import List, Optional

# Import the Gemini library
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# --- CORS Configuration ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# --- MongoDB Connection ---
MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise ValueError("MONGO_URI environment variable not set.")
try:
    client = MongoClient(MONGO_URI)
    db = client["study_recommender"]
    users_collection = db["users"]
    resources_collection = db["resources"]
    client.admin.command('ping')
    print("MongoDB connection successful!")
except Exception as e:
    raise HTTPException(status_code=500, detail=f"Failed to connect to database: {e}")

# --- Configure Gemini API on startup ---
@app.on_event("startup")
async def startup_event():
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if gemini_api_key:
        genai.configure(api_key=gemini_api_key)
        print("Gemini API configured successfully.")
    else:
        print("GEMINI_API_KEY not set. The Gemini API endpoint will not work.")

# --- Pydantic Models ---
class User(BaseModel):
    name: str
    goal: str
    level: str

# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Backend is running ✅"}

# This endpoint now uses the Gemini API
@app.post("/dynamic_path/")
async def generate_path(user: User):
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not configured. Please check your .env file.")

    try:
        gemini_model = genai.GenerativeModel('gemini-2.0-flash')
        prompt = f"""
        Generate a personalized and detailed learning path for a user whose goal is: "{user.goal}" and their current knowledge level is: "{user.level}".

        The path should be structured as a numbered list of topics. For each topic, provide a brief, actionable description.

        Example Format:
        1. Topic Name
           - Brief description and why it is important.
        2. Another Topic
           - What it covers and its importance.
        """
        response = gemini_model.generate_content(prompt)
        generated_path = response.text
        return {"name": user.name, "goal": user.goal, "level": user.level, "path": generated_path}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

# This endpoint is kept for reference, but the frontend no longer uses it.
@app.post("/add_user/")
async def add_user(user: User):
    existing_user = users_collection.find_one({"name": user.name})
    if existing_user:
        return {"message": f"User '{user.name}' already exists. No new user added."}
    
    result = users_collection.insert_one(user.dict())
    return {"message": "User added successfully!", "user_id": str(result.inserted_id)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)