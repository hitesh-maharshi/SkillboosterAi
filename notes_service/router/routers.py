from fastapi import APIRouter, HTTPException
from model.model import User, YoutubeRequest
from service import notes_service, notes_from_youtube


router = APIRouter()


@router.post("/notes")
async def search_topic(user: User):

    response = await notes_service.notes(user)

    return {
        "success": True,
        "response": response
    }


@router.post("/generate-notes")
async def generate_youtube_notes(data: YoutubeRequest):

    transcript = notes_from_youtube.extract_transcript_details(
        data.youtube_url
    )

    if not transcript:
        raise HTTPException(
            status_code=400,
            detail="Could not fetch transcript"
        )

    notes = await notes_from_youtube.generate_notes(transcript)

    return {
        "notes": notes
    }