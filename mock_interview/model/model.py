from pydantic import BaseModel

class User(BaseModel):
    topic: str
    role: str
    level: str
    id: str 
