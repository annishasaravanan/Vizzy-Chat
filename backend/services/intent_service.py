def detect_intent(prompt: str) -> str:
    """
    Detect user intent based on the keywords in their prompt.
    Supported intents: 'poster', 'logo', 'image', 'video'
    Default: 'image'
    """
    if not prompt:
        return "image"
        
    prompt_lower = prompt.lower()
    
    if "poster" in prompt_lower or "ad" in prompt_lower or "flyer" in prompt_lower:
        return "poster"
    elif "logo" in prompt_lower or "branding" in prompt_lower or "icon" in prompt_lower:
        return "logo"
    elif "video" in prompt_lower or "gif" in prompt_lower or "motion" in prompt_lower or "animation" in prompt_lower:
        return "video"
    elif "image" in prompt_lower or "photo" in prompt_lower or "picture" in prompt_lower or "renaissance" in prompt_lower or "painting" in prompt_lower or "pixar" in prompt_lower or "art" in prompt_lower:
        return "image"
    else:
        # Default to image generation for general creative prompts
        return "image"
