from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()   # load .env file

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENROUTER_BASE_URL"))

def search_topic(topic: str) -> str:
    response = client.chat.completions.create(
        model="openai/gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "You are an expert that provides interview questions for any technical topic."
            },
            {
                "role": "user",
                 "content": f"Give all name of job interviews are hled in that topic for hiring someone '{topic}'. Return only a simple list, no explanation."
            }
        ]
    )
    return response.choices[0].message.content