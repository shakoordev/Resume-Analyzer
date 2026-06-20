from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
from datetime import datetime

class MongoDBManager:
    client: AsyncIOMotorClient = None

db_manager = MongoDBManager()

async def connect_to_mongo():
    db_manager.client = AsyncIOMotorClient(settings.MONGO_URI)
    print("Connected to MongoDB")

async def close_mongo_connection():
    if db_manager.client:
        db_manager.client.close()
        print("Closed MongoDB connection")

async def save_parsed_resume(resume_data: dict):
    if not db_manager.client:
        return None
    db = db_manager.client[settings.DATABASE_NAME]
    collection = db["resumes"]
    
    resume_data["created_at"] = datetime.utcnow()
    result = await collection.insert_one(resume_data)
    return str(result.inserted_id)
