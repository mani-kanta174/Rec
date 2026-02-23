import os
from dotenv import load_dotenv

# Load main .env variables
load_dotenv()

def get_openai_api_key() -> str:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key or api_key == "your_openai_api_key_here":
        raise ValueError("Missing or invalid OPENAI_API_KEY setup in .env")
    return api_key
