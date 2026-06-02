from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
from youtube_transcript_api import YouTubeTranscriptApi
from urllib.parse import urlparse, parse_qs
import os

load_dotenv()

# ------------------- LLM -------------------

llm = ChatOpenAI(
    model="gpt-4o-mini",
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENROUTER_BASE_URL")
)

# ------------------- PROMPT -------------------

prompt = """
You are an expert YouTube video summarizer.

Your task:
- Read transcript carefully
- Generate detailed learning notes
- Use headings and bullet points
- Explain concepts clearly
- Keep notes practical and easy to understand
- Add key takeaways
"""

# ------------------- TRANSCRIPT -------------------

def extract_transcript_details(youtube_video_url):

    try:
        # Extract Video ID
        if "youtu.be" in youtube_video_url:
            video_id = youtube_video_url.split("/")[-1].split("?")[0]

        else:
            parsed_url = urlparse(youtube_video_url)
            video_id = parse_qs(parsed_url.query).get("v", [None])[0]

        print("VIDEO ID:", video_id)

        if not video_id:
            return None

        # Create API object
        api = YouTubeTranscriptApi()

        # Fetch transcript
        transcript = api.fetch(video_id, languages=['en', 'hi'])
        # Convert transcript to text
        transcript_text = " ".join(
            [item["text"] if isinstance(item, dict) else item.text for item in transcript]
        )

        return transcript_text

    except Exception as e:
        print("TRANSCRIPT ERROR:", str(e))
        return None


# ------------------- NOTES GENERATION -------------------

async def generate_notes(transcript_text):

    transcript_text = transcript_text[:20000]

    final_prompt = f"""
    {prompt}

    TRANSCRIPT:
    {transcript_text}
    """

    response = await llm.ainvoke(final_prompt)

    return response.content