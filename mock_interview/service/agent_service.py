import os
import re
import asyncio
import json
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from model.model import User
from dependencies import redis_client

load_dotenv()

# ---------------- LLM ----------------
llm = ChatOpenAI(
    model="gpt-4o-mini",
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENROUTER_BASE_URL")
)

# ---------------- STEP 1: INITIAL QUESTIONS ----------------
async def interview(user: User):
    prompt = f"""
You are a professional interviewer.

Ask exactly 5 interview questions only.

Topic: {user.topic}
Role: {user.role}

Rules:
- Ask one-line professional interview questions
- Do not add explanation
- Output only questions
"""

    response = await llm.ainvoke(prompt)
    result = response.content

    queue = [
        re.sub(r'^\d+[\).\-\s]*', '', q).strip()
        for q in result.split("\n")
        if q.strip()
    ]

    return queue


# ---------------- STEP 2: CROSS QUESTIONS ----------------
async def create_cross_question(session_id: str):
    data = await redis_client.get(session_id)
    if not data:
        return []

    prompt = f"""
You are a senior technical interviewer.

Analyze the candidate answers carefully.

Generate EXACTLY 2 follow-up interview questions.

Rules:
- only give question not give extra words insted of questions
- Questions must sound natural
- Ask based on weak areas
- Ask technical cross questions
- Output only questions

Interview Data:
{data}
"""

    response = await llm.ainvoke(prompt)
    questions = [
        q.strip()
        for q in response.content.split("\n")
        if q.strip()
    ]

    return questions


# ---------------- STEP 3: SCORE ----------------
async def score(session_id: str):
    data = await redis_client.get(session_id)
    if not data:
        return {"score": 0, "strengths": [], "weaknesses": [], "feedback": "No interview data found"}

    prompt = f"""
Analyze the complete interview data provided below.
Return your evaluation as a JSON object with the following structure:
{{
  "score": <number out of 10>,
  "strengths": [<list of technical strengths>],
  "weaknesses": [<list of technical weaknesses>],
  "feedback": "<final HR feedback summary>"
}}

Ensure the output is ONLY valid JSON.

Interview Data:
{data}
"""

    response = await llm.ainvoke(prompt)
    try:
        content = response.content.strip()
        if content.startswith("```json"):
            content = content[7:-3].strip()
        elif content.startswith("```"):
            content = content[3:-3].strip()
            
        return json.loads(content)
    except Exception as e:
        print(f"Error parsing score JSON: {e}")
        return {"score": 0, "strengths": [], "weaknesses": [], "feedback": response.content}