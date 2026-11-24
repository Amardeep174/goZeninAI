
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from bson import ObjectId
from pydantic import BaseModel, EmailStr
from app.database import users_collection
import bcrypt
import jwt
import os
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/auth", tags=["Authentication"])

SECRET_KEY = os.getenv("JWT_SECRET", "development-secret-change-this")
ALGORITHM = "HS256"


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    
class OnboardingRequest(BaseModel):
    age: int
    height: float
    weight: float
    goal: str
    level: str
    days: int
    location: str
    diet: str

def create_token(user_id: str):
    payload = {
        "userId": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        token = credentials.credentials

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("userId")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User not found"
            )

        return user

    except (jwt.InvalidTokenError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


@router.post("/register")
def register(data: RegisterRequest):
    email = str(data.email).lower()

    if users_collection.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email already registered")

    password_hash = bcrypt.hashpw(
        data.password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    user = {
        "name": data.name,
        "email": email,
        "passwordHash": password_hash,
        "onboarding": {}
    }

    result = users_collection.insert_one(user)
    token = create_token(str(result.inserted_id))

    return {
        "message": "Account created successfully",
        "token": token,
        "user": {
            "id": str(result.inserted_id),
            "name": data.name,
            "email": email
        }
    }


@router.post("/login")
def login(data: LoginRequest):
    email = str(data.email).lower()
    user = users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    password_valid = bcrypt.checkpw(
        data.password.encode("utf-8"),
        user["passwordHash"].encode("utf-8")
    )

    if not password_valid:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(str(user["_id"]))

    return {
        "message": "Login successful",
        "token": token,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"]
        }
    }

@router.put("/onboarding")
def save_onboarding(
    data: OnboardingRequest,
    current_user: dict = Depends(get_current_user)
):
    result = users_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "onboarding": data.model_dump()
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": "Onboarding data saved successfully",
        "onboarding": data.model_dump()
    }