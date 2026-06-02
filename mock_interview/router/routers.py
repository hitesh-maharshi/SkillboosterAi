from fastapi import APIRouter, Body
from model.model import User
from service import user_service, agent_service
from dependencies import redis_client
import json

router = APIRouter()

@router.post("/user")
async def search_Topic(user: User):
   return {"response": user_service.search_topic(user.topic)}

@router.post("/start-interview")
async def start_interview(user: User):
    questions = await agent_service.interview(user)
    # Clear any old session data if necessary
    session_id = f"user:{user.id}:session"
    await redis_client.delete(session_id)
    return {"questions": questions}

@router.post("/submit-answer")
async def submit_answer(
    user: User = Body(...),
    question: str = Body(...),
    answer: str = Body(...),
    question_count: int = Body(...)
):
    session_id = f"user:{user.id}:session"
    
    # Get current history
    history_raw = await redis_client.get(session_id)
    history = json.loads(history_raw) if history_raw else []
    
    # Add new entry
    history.append({
        "question": question,
        "answer": answer
    })
    
    # Save back to redis
    await redis_client.set(session_id, json.dumps(history))
    
    # Generate follow-up if needed (every 2nd question)
    follow_ups = []
    if question_count % 2 == 0:
        follow_ups = await agent_service.create_cross_question(session_id)
    
    return {"follow_ups": follow_ups}

@router.post("/get-score")
async def get_score(user: User):
    session_id = f"user:{user.id}:session"
    result = await agent_service.score(session_id)
    # Clear the redis conversation after evaluation
    await redis_client.delete(session_id)
    return {"response": result}

@router.post("/leave")
async def leave(user: User):
    session_id = f"user:{user.id}:session"
    
    # 1. Get the score and feedback before deleting the data
    result = await agent_service.score(session_id)
    
    # 2. Clear the redis conversation
    await redis_client.delete(session_id)
    
    return {"response": result}
