import os
import uuid
import aiofiles
from bson import ObjectId
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.encoders import jsonable_encoder
from app.services.resume_parser import extract_text
from app.services.ai.gemini import analyze_resume_text, normalize_skills, generate_learning_roadmap
from app.services.job_matcher import matcher
from app.db.mongodb import save_parsed_resume, db_manager
from app.core.config import settings

router = APIRouter()

UPLOAD_DIR = "uploads"
MAX_UPLOAD_BYTES = 15 * 1024 * 1024

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    allowed_extensions = ('.pdf', '.docx', '.doc')
    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")
        
    try:
        # Generate a unique safe filename
        ext = file.filename.split('.')[-1]
        unique_filename = f"{uuid.uuid4()}.{ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Read the file bytes
        file_bytes = await file.read()
        if len(file_bytes) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size is {MAX_UPLOAD_BYTES // (1024 * 1024)} MB.",
            )
        if len(file_bytes) < 64:
            raise HTTPException(status_code=400, detail="File is empty or too small to be a valid resume.")
        
        # Save securely to disk
        async with aiofiles.open(file_path, 'wb') as out_file:
            await out_file.write(file_bytes)
        
        # 1. Parse text from the file
        raw_text = extract_text(file_bytes, file.filename)
        if not (raw_text or "").strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract readable text from this file. Try another PDF/DOCX or ensure the document is not image-only.",
            )
        
        # 2. Analyze the text using Gemini AI
        analysis_result = analyze_resume_text(raw_text)
        
        # 3. Clean the skills array using Gemini Standardizer
        raw_skills = analysis_result.get("skills", [])
        cleaned_skills = normalize_skills(raw_skills) if raw_skills else []
        analysis_result["skills"] = cleaned_skills
        
        # 4. Match Jobs using the FAISS dense vector search index (empty if index not built)
        matched_jobs = (
            matcher.match_skills(cleaned_skills) if cleaned_skills else []
        )

        professional_summary = (analysis_result.get("professional_summary") or "").strip()

        insights = {
            "inferred_role_focus": (analysis_result.get("inferred_role_focus") or "").strip(),
            "experience_band": (analysis_result.get("experience_band") or "").strip(),
            "core_strengths": analysis_result.get("core_strengths") or [],
            "career_highlights": analysis_result.get("career_highlights") or [],
            "ats_keywords": analysis_result.get("ats_keywords") or [],
            "resume_improvements": analysis_result.get("resume_improvements") or [],
        }
        quick_stats = {
            "skills_count": len(cleaned_skills),
            "roles_count": len(analysis_result.get("experience") or []),
            "education_count": len(analysis_result.get("education") or []),
            "highlight_bullets": len(insights["career_highlights"]),
            "keyword_terms": len(insights["ats_keywords"]),
        }
        
        # 5. Learning roadmap: use best job title available (matched job > first role > generic)
        roadmap_title = "Software Developer"
        if matched_jobs:
            roadmap_title = matched_jobs[0].get("title") or roadmap_title
        elif analysis_result.get("experience"):
            roadmap_title = analysis_result["experience"][0].get("title") or roadmap_title

        recommendations = {}
        if cleaned_skills:
            recommendations = generate_learning_roadmap(
                target_job_title=roadmap_title,
                candidate_skills=cleaned_skills,
            )
            
        # 6. Save comprehensively to MongoDB
        resume_record = {
            "filename": file.filename,
            "filepath": file_path,
            "summary": professional_summary,
            "professional_summary": professional_summary,
            "skills": cleaned_skills,
            "experience": analysis_result.get("experience", []),
            "education": analysis_result.get("education", []),
            "insights": insights,
            "quick_stats": quick_stats,
            "matched_jobs": matched_jobs,
            "recommendations": recommendations,
        }
        
        resume_id = await save_parsed_resume(resume_record)
        
        # 7. Return entire unified pipeline state to Frontend
        return {
            "resume_id": resume_id,
            "message": "Analysis complete.",
            "file_path": file_path,
            "professional_summary": professional_summary,
            "parsed_skills": cleaned_skills,
            "experience": resume_record["experience"],
            "education": resume_record["education"],
            "insights": insights,
            "quick_stats": quick_stats,
            "matched_jobs": matched_jobs,
            "recommendations": recommendations,
            "analysis_meta": analysis_result.get("_meta") or {},
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")

@router.get("/{resume_id}")
async def get_resume_analysis(resume_id: str):
    if not db_manager.client:
        raise HTTPException(status_code=503, detail="Database unavailable")
    db = db_manager.client[settings.DATABASE_NAME]
    try:
        oid = ObjectId(resume_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid resume ID")
    doc = await db["resumes"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    return jsonable_encoder(doc)
