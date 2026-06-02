import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from model.model import User

load_dotenv()

llm = ChatOpenAI(
    model="gpt-4o-mini",
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENROUTER_BASE_URL")
)

async def notes(user: User):
    prompt = f"""
You are an expert AI learning assistant.

Your task is to generate high-quality learning notes that help users improve their skills step-by-step.

TOPIC:
{user.topic}

IMPORTANT INSTRUCTIONS:
- Generate practical and easy-to-understand notes
- Focus on skill improvement and real understanding
- Use beginner-friendly language
- Explain concepts clearly
- Use markdown formatting
- Use headings, bullet points, and code examples where needed
- Add real-world examples
- Add best practices and tips
- Avoid unnecessary theory
- Make content engaging and structured

NOTES STRUCTURE:

# Topic Name

## Introduction
- Explain what the topic is
- Explain why this skill is important
- Mention where it is used in real projects

## Core Concepts
- Explain important concepts one by one
- Keep explanations simple and practical

## Step-by-Step Learning
- Explain how to learn or use the topic
- Break difficult concepts into smaller parts

## Examples
- Add practical examples
- Add code examples if needed

## Best Practices
- Mention industry best practices
- Mention common mistakes beginners make

## Real World Usage
- Explain where this skill is used in companies/projects

## Quick Revision Points
- Add short important points for quick revision

## Interview / Practice Questions
- Add beginner to intermediate questions

## Learning Roadmap
- Mention what to learn next after this topic

IMPORTANT:
- Notes should feel like a premium learning resource
- Content should help users actually improve their skills
- Keep explanations clear and practical
- Generate detailed and structured content
"""

    response = await llm.ainvoke(prompt)
    result = response.content
    return result