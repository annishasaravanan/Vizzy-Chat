from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class GenerateRequest(BaseModel):
    prompt: str = Field(..., example="Create a luxury coffee poster")
    image_path: Optional[str] = Field(None, example="uploads/my_photo.jpg")

class ConversationResponse(BaseModel):
    id: int
    prompt: str
    response: Dict[str, Any] # Parsed JSON response containing text, images list, intent, etc.
    created_at: datetime

    class Config:
        from_attributes = True
