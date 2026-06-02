from pydantic import BaseModel

class User(BaseModel):
    topic: str
    level: str
   
class YoutubeRequest(BaseModel):
    youtube_url: str
