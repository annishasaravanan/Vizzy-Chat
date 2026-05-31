from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
import logging
import httpx
import os

from db.database import get_db
from db.models import Conversation
from schemas.schemas import GenerateRequest, ConversationResponse
from services.intent_service import detect_intent
from services.openai_service import generate_images, transform_image, generate_text
from services.image_service import save_uploaded_file

router = APIRouter()
logger = logging.getLogger("routes")
logging.basicConfig(level=logging.INFO)

@router.post("/generate")
async def generate(request: GenerateRequest, db: Session = Depends(get_db)):
    """
    Generate image variations or transform an image based on the prompt and intent.
    Stores the conversation turn (prompt and result) in the database.
    """
    try:
        prompt = request.prompt.strip()
        if not prompt:
            raise HTTPException(status_code=400, detail="Prompt cannot be empty")
            
        # 1. Intent Detection
        intent = detect_intent(prompt)
        logger.info(f"Detected intent '{intent}' for prompt: '{prompt}'")
        
        # 2. Generation or Transformation
        if request.image_path:
            logger.info(f"Image transformation requested. Ref image: {request.image_path}")
            images = await transform_image(
                image_path=request.image_path,
                prompt=prompt,
                intent=intent,
                n=4
            )
            response_text = await generate_text(prompt)
        else:
            logger.info("Image generation requested.")
            images = await generate_images(
                prompt=prompt,
                intent=intent,
                n=4
            )
            response_text = await generate_text(prompt)
            
        # 3. Save to Database
        # The response column stores a JSON string of the structure we need in the frontend
        response_data = {
            "text": response_text,
            "images": images,
            "intent": intent,
            "image_path": request.image_path
        }
        
        db_conversation = Conversation(
            prompt=prompt,
            response=json.dumps(response_data)
        )
        db.add(db_conversation)
        db.commit()
        db.refresh(db_conversation)
        
        # 4. Return formatted response
        return {
            "id": db_conversation.id,
            "prompt": db_conversation.prompt,
            "response": response_data,
            "created_at": db_conversation.created_at
        }
        
    except Exception as e:
        logger.exception("Error in generate endpoint")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    """
    Upload an image for transformation.
    Stores it in the 'uploads/' folder and returns the path.
    """
    try:
        content = await file.read()
        filepath = save_uploaded_file(content, file.filename)
        return {
            "filename": file.filename,
            "filepath": filepath
        }
    except Exception as e:
        logger.exception("Error in upload endpoint")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):
    """
    Retrieve all conversation history from the database, ordered by created_at descending.
    """
    try:
        conversations = db.query(Conversation).order_by(Conversation.created_at.desc()).all()
        result = []
        for conv in conversations:
            try:
                parsed_response = json.loads(conv.response)
            except Exception:
                parsed_response = {"text": conv.response, "images": [], "intent": "image", "image_path": None}
                
            result.append({
                "id": conv.id,
                "prompt": conv.prompt,
                "response": parsed_response,
                "created_at": conv.created_at
            })
        return result
    except Exception as e:
        logger.exception("Error fetching conversations")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    """
    Delete a specific conversation from history.
    """
    try:
        conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
        db.delete(conv)
        db.commit()
        return {"detail": "Conversation deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error deleting conversation")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/download")
async def download_image(url: str = Query(..., description="The direct URL of the image to download")):
    """
    Proxy endpoint to download external/internal images bypassing CORS issues in the browser.
    """
    try:
        # Check if URL is local path or absolute url
        if url.startswith("/"):
            # Local file path, e.g. /generated/filename.png
            local_path = url.lstrip("/")
            if not os.path.exists(local_path):
                raise HTTPException(status_code=404, detail="File not found")
                
            def iterfile():
                with open(local_path, mode="rb") as file_like:
                    yield from file_like
                    
            filename = os.path.basename(local_path)
            return StreamingResponse(
                iterfile(), 
                media_type="image/png",
                headers={"Content-Disposition": f"attachment; filename={filename}"}
            )
        else:
            # External URL (e.g. from openai CDN or picsum fallback)
            async def stream_external():
                async with httpx.AsyncClient() as http_client:
                    async with http_client.stream("GET", url) as r:
                        if r.status_code != 200:
                            raise HTTPException(status_code=400, detail="Could not fetch remote image")
                        async for chunk in r.iter_bytes():
                            yield chunk
                            
            filename = url.split("?")[0].split("/")[-1]
            if not filename.endswith((".png", ".jpg", ".jpeg", ".webp")):
                filename = "downloaded_image.png"
                
            return StreamingResponse(
                stream_external(),
                media_type="image/png",
                headers={"Content-Disposition": f"attachment; filename={filename}"}
            )
    except Exception as e:
        logger.exception("Error in download endpoint")
        raise HTTPException(status_code=500, detail=f"Download failed: {str(e)}")
