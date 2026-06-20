from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers import resumes, jobs, auth
from app.core.config import settings

from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.services.job_matcher import matcher

app = FastAPI(title=settings.PROJECT_NAME, version=settings.VERSION)

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()
    matcher.load()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

# CORS: explicit ports + localhost/127.0.0.1 on any port (Vite uses 5173, 5174, … when busy)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?/?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resumes.router, prefix=f"{settings.API_V1_STR}/resumes", tags=["resumes"])
app.include_router(jobs.router, prefix=f"{settings.API_V1_STR}/jobs", tags=["jobs"])
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])

@app.get("/")
async def root():
    return {"message": "Welcome to AI Resume Analyzer API"}

@app.get("/api/test")
async def test_route():
    return {"status": "success", "message": "Test route is working perfectly!"}
