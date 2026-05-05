#!/usr/bin/env python3
"""Generate carousel slide images using Gemini API."""

import os
import sys
import base64
from pathlib import Path

try:
    import google.generativeai as genai
except ImportError:
    print("Installing google-generativeai...")
    os.system("pip install google-generativeai")
    import google.generativeai as genai

def generate_image(prompt, output_path, input_image_path=None):
    """Generate an image using Gemini API."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY environment variable not set")
        sys.exit(1)

    genai.configure(api_key=api_key)
    model = genai.ImageGenerationModel("gemini-3.1-flash-image-preview")

    kwargs = {"prompt": prompt}

    if input_image_path and os.path.exists(input_image_path):
        with open(input_image_path, "rb") as f:
            image_data = base64.b64encode(f.read()).decode()
        kwargs["image"] = {"data": image_data, "mime_type": "image/jpeg"}

    try:
        result = model.generate_images(**kwargs)
        if result.images:
            image = result.images[0]
            image.save(output_path)
            print(f"Generated: {output_path}")
        else:
            print("Error: No image generated")
            sys.exit(1)
    except Exception as e:
        print(f"Error generating image: {e}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python generate_image.py <prompt> <output_path> [input_image_path]")
        sys.exit(1)

    prompt = sys.argv[1]
    output_path = sys.argv[2]
    input_image = sys.argv[3] if len(sys.argv) > 3 else None

    generate_image(prompt, output_path, input_image)
