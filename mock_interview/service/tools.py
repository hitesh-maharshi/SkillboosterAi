from langchain.tools import tool
import redis
import json

# Redis connection
redis_client = redis.Redis(host="localhost", port=6379, decode_responses=True)

@tool
def get_all_chat_history() -> str:
    """
    Fetch all stored chat history (questions and answers) from Redis.
    Returns JSON string.
    """
    data = redis_client.get("chat_history")
    
    if not data:
        return "No chat history found."
    
    try:
        chat_data = json.loads(data)
        return json.dumps(chat_data, indent=2)
    except Exception as e:
        return f"Error reading chat history: {str(e)}"