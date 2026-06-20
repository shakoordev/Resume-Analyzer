from fastapi import APIRouter, HTTPException
from app.services.job_matcher import matcher
from app.db.mongodb import db_manager
from app.core.config import settings
from bson import ObjectId

router = APIRouter()

@router.get("/matches/{resume_id}")
async def get_job_matches(resume_id: str):
    if not db_manager.client:
        raise HTTPException(status_code=503, detail="Database unavailable")
    db = db_manager.client[settings.DATABASE_NAME]
    try:
        oid = ObjectId(resume_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Resume ID")
    resume = await db["resumes"].find_one({"_id": oid})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    # 2. Construct dense embedding context
    resume_skills = ", ".join(resume.get("skills", []))
    resume_summary = resume.get("summary", "")
    # In case the new parser format is used
    experience = resume.get("experience", [])
    exp_summary = " ".join([ex.get('description', '') for ex in experience])
    
    query_text = f"{resume_summary}. {exp_summary}. Skills: {resume_skills}".strip()
    
    if not query_text or query_text == ". . Skills:":
        raise HTTPException(status_code=400, detail="Resume is empty or unparsable.")
        
    # 3. Query FAISS
    try:
        matches = matcher.match_resume(query_text, top_k=3)
        return {
            "resume_id": resume_id,
            "query_context": query_text,
            "top_matches": matches
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
