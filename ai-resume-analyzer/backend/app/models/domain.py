from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class JobDomain(BaseModel):
    id: str = Field(alias="_id")
    title: str
    description: str
    requirements: List[str]
    created_at: datetime

class ResumeDomain(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    parsed_skills: List[str]
    experience_years: int
    created_at: datetime
