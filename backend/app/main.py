import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

# Import database engine, base class and models to ensure registration
from db.database import engine, Base
import db.models # Register models

# Create database tables automatically
Base.metadata.create_all(bind=engine)

# Import routes
from app.api.routes import router as api_router

app = FastAPI(
    title="Vizzy Chat API",
    description="Backend API for Vizzy Chat - ChatGPT-like creative assistant",
    version="1.0.0"
)

# Configure CORS to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure static directories exist
os.makedirs("uploads", exist_ok=True)
os.makedirs("generated", exist_ok=True)

# Mount static folders for images
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/generated", StaticFiles(directory="generated"), name="generated")

# Include api router
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Vizzy Chat API is running successfully!"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
