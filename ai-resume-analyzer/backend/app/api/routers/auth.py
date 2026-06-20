import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from app.db.mongodb import db_manager
from app.core.config import settings
from app.core.security import get_password_hash, verify_password, create_access_token, oauth2_scheme
from app.models.user import UserCreate, UserResponse, Token
from datetime import datetime

router = APIRouter()

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # Avoid PyJWT v3 breaking changes, pass algorithms correctly
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
        
    if not db_manager.client:
        raise credentials_exception
        
    db = db_manager.client[settings.DATABASE_NAME]
    user = await db["users"].find_one({"username": username})
    if user is None:
        raise credentials_exception
    
    return UserResponse(
        id=str(user["_id"]),
        username=user["username"],
        email=user["email"]
    )

@router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate):
    if not db_manager.client:
        raise HTTPException(status_code=500, detail="Database disconnected")
        
    db = db_manager.client[settings.DATABASE_NAME]
    users_collection = db["users"]
    
    # Check if username or email exists
    existing_user = await users_collection.find_one({"$or": [{"email": user.email}, {"username": user.username}]})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered"
        )
        
    user_dict = user.model_dump()
    user_dict["password"] = get_password_hash(user_dict.pop("password"))
    user_dict["created_at"] = datetime.utcnow()
    
    result = await users_collection.insert_one(user_dict)
    
    return UserResponse(
        id=str(result.inserted_id),
        username=user.username,
        email=user.email
    )

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    if not db_manager.client:
        raise HTTPException(status_code=500, detail="Database disconnected")
        
    db = db_manager.client[settings.DATABASE_NAME]
    user = await db["users"].find_one({"username": form_data.username})
    
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: UserResponse = Depends(get_current_user)):
    return current_user
