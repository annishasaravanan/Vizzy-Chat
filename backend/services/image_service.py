import os
import uuid
from PIL import Image
import logging

logger = logging.getLogger("image_service")
logging.basicConfig(level=logging.INFO)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def save_uploaded_file(file_content: bytes, original_filename: str) -> str:
    """Save an uploaded file with a unique UUID filename.

    Returns the relative URL path (e.g. "/uploads/uuid.ext") used by the frontend.
    """
    # Extract file extension safely; default to .jpg if missing
    _, ext = os.path.splitext(original_filename)
    if not ext:
        ext = ".jpg"
    # Generate a unique filename to avoid collisions
    unique_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    # Write the uploaded bytes to disk
    with open(file_path, "wb") as f:
        f.write(file_content)
    logger.info(f"Saved uploaded file to {file_path}")
    # Return the URL path that matches the FastAPI static mount
    return f"/uploads/{unique_filename}"

def make_square_png(image_path: str) -> str:
    """
    Opens an image, crops it to a square, converts it to RGBA PNG (required by OpenAI Image Variations),
    and saves it to a new file. Returns the path of the new square image.
    """
    clean_path = image_path.lstrip("/")
    if not os.path.exists(clean_path):
        raise FileNotFoundError(f"Image not found at {clean_path}")
        
    img = Image.open(clean_path)
    
    # Calculate crop area for square
    width, height = img.size
    min_dim = min(width, height)
    
    left = (width - min_dim) / 2
    top = (height - min_dim) / 2
    right = (width + min_dim) / 2
    bottom = (height + min_dim) / 2
    
    # Crop the image
    img_cropped = img.crop((left, top, right, bottom))
    
    # Resize to standard size (e.g. 512x512) for faster upload/processing
    img_resized = img_cropped.resize((512, 512), Image.Resampling.LANCZOS)
    
    # Save as PNG
    dir_name = os.path.dirname(clean_path)
    base_name = os.path.splitext(os.path.basename(clean_path))[0]
    square_path = os.path.join(dir_name, f"{base_name}_square.png")
    
    img_resized.save(square_path, "PNG")
    logger.info(f"Created square PNG image at {square_path}")
    
    return f"/{square_path.replace(os.sep, '/')}"
