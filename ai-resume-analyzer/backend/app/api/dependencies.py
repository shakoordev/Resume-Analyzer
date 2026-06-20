# Dependencies injection for FastAPI
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

def get_database():
    client = AsyncIOMotorClient(settings.MONGO_URI)
    return client[settings.DATABASE_NAME]
