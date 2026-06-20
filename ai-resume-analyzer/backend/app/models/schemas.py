from pydantic import BaseModel
from typing import List, Optional

class ResumeUploadResponse(BaseModel):
    resume_id: str
    message: str
    parsed_skills: List[str]
    
class JobMatchResponse(BaseModel):
    job_id: str
    title: str
    match_score: float
