
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field
from app.database import users_collection
import bcrypt
import jwt
import os
import secrets
import hashlib
from google.oauth2 import id_token
from google.auth.transport import requests
from app.services.email_service import send_verification_email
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

class GoogleLoginRequest(BaseModel):
    credential: str
    mode: str

class VerifyEmailRequest(BaseModel):
    email: EmailStr
    otp: str
    
class OnboardingRequest(BaseModel):
    age: int
    height: float
    weight: float
    goal: str
    level: str
    days: int
    location: str
    diet: str
    weeklySplit: dict = Field(default_factory=dict)

def create_token(user_id: str):
    payload = {
        "userId": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

security = HTTPBearer()

def generate_otp():
    return f"{secrets.randbelow(1000000):06d}"


def hash_otp(otp: str):
    return hashlib.sha256(otp.encode()).hexdigest()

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
    email = str(data.email).lower().strip()

    if users_collection.find_one({"email": email}):
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    if len(data.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters"
        )

    password_hash = bcrypt.hashpw(
        data.password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    otp = generate_otp()

    user = {
        "name": data.name.strip(),
        "email": email,
        "passwordHash": password_hash,
        "emailVerified": False,
        "emailVerification": {
            "otpHash": hash_otp(otp),
            "expiresAt": datetime.now(timezone.utc) + timedelta(minutes=10),
            "attempts": 0
        },
        "onboarding": {}
    }

    result = users_collection.insert_one(user)

    try:
        send_verification_email(email, otp)
    except Exception:
        users_collection.delete_one({"_id": result.inserted_id})
        raise HTTPException(
            status_code=502,
            detail="Unable to send verification email. Please try again."
        )

    return {
        "message": "Verification code sent to your email.",
        "email": email
    }


@router.post("/verify-email")
def verify_email(data: VerifyEmailRequest):
    email = str(data.email).lower().strip()

    user = users_collection.find_one({"email": email})
    


    if not user:
        raise HTTPException(
            status_code=404,
            detail="Account not found. Please register again."
        )

    if user.get("emailVerified"):
        raise HTTPException(
            status_code=400,
            detail="Email is already verified. Please log in."
        )

    verification = user.get("emailVerification", {})

    if not verification:
        raise HTTPException(
            status_code=400,
            detail="No verification code found. Please register again."
        )

    expires_at = verification.get("expiresAt")

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=400,
            detail="Verification code expired. Please register again."
        )

    if verification.get("attempts", 0) >= 5:
        raise HTTPException(
            status_code=429,
            detail="Too many incorrect attempts. Please register again."
        )

    if not secrets.compare_digest(
        hash_otp(data.otp),
        verification["otpHash"]
    ):
        users_collection.update_one(
            {"_id": user["_id"]},
            {"$inc": {"emailVerification.attempts": 1}}
        )

        raise HTTPException(
            status_code=400,
            detail="Incorrect verification code."
        )

    users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {"emailVerified": True},
            "$unset": {"emailVerification": ""}
        }
    )

    token = create_token(str(user["_id"]))

    return {
        "message": "Email verified successfully!",
        "token": token,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"]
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

    if user.get("emailVerified") is False:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email before logging in."
    )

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

@router.post("/google")
def google_login(data: GoogleLoginRequest):
    client_id = os.getenv("GOOGLE_CLIENT_ID")

    if not client_id:
        raise HTTPException(
            status_code=500,
            detail="Google authentication is not configured."
        )

    try:
        google_user = id_token.verify_oauth2_token(
            data.credential,
            requests.Request(),
            client_id
        )

        email = google_user.get("email", "").lower().strip()
        name = google_user.get("name", "Google User")

        if not email or not google_user.get("email_verified"):
            raise HTTPException(
                status_code=401,
                detail="Google email is not verified."
            )

        
    
        user = users_collection.find_one({"email": email})
        is_new_user = user is None

        if data.mode not in ("signup", "login"):
            raise HTTPException(
                status_code=400,
                detail="Invalid authentication mode."
            )

        if data.mode == "signup" and not is_new_user:
            raise HTTPException(
                status_code=409,
                detail="This email already has an account. Please log in."
            )

        if data.mode == "login" and is_new_user:
            raise HTTPException(
                status_code=404,
                detail="This Gmail is not registered. Please create an account first."
            )

        if is_new_user:
            password_hash = bcrypt.hashpw(
                secrets.token_urlsafe(32).encode("utf-8"),
                bcrypt.gensalt()
            ).decode("utf-8")

            user_data = {
                "name": name,
                "email": email,
                "passwordHash": password_hash,
                "emailVerified": True,
                "authProvider": "google",
                "onboarding": {}
            }

            result = users_collection.insert_one(user_data)
            user = users_collection.find_one({"_id": result.inserted_id})

        token = create_token(str(user["_id"]))


        return {
    "message": "Google authentication successful",
    "token": token,
    "is_new_user": is_new_user,
    "user": {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "onboarding": user.get("onboarding", {})
    }
}

    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google credential."
        )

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


@router.get("/me")
def get_my_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": str(current_user["_id"]),
        "name": current_user["name"],
        "email": current_user["email"],
        "onboarding": current_user.get("onboarding", {})
    }


class UpdateNameRequest(BaseModel):
    name: str


@router.put("/update-name")
def update_name(
    data: UpdateNameRequest,
    current_user: dict = Depends(get_current_user)
):
    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty"
        )

    users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"name": name}}
    )

    return {
        "message": "Name updated successfully",
        "name": name
    }


class UpdateProfileRequest(BaseModel):
    name: str
    age: int = Field(ge=13, le=100)


@router.put("/update-profile")
def update_profile(
    data: UpdateProfileRequest,
    current_user: dict = Depends(get_current_user)
):
    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty."
        )

    onboarding = current_user.get("onboarding", {}).copy()
    onboarding["age"] = data.age

    users_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "name": name,
                "onboarding": onboarding
            }
        }
    )

    return {
        "message": "Profile updated successfully.",
        "name": name,
        "age": data.age
    }


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=72)


@router.put("/change-password")
def change_password(
    data: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user)
):
    password_valid = bcrypt.checkpw(
        data.current_password.encode("utf-8"),
        current_user["passwordHash"].encode("utf-8")
    )

    if not password_valid:
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect."
        )

    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different."
        )

    new_password_hash = bcrypt.hashpw(
        data.new_password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"passwordHash": new_password_hash}}
    )

    return {
        "message": "Password changed successfully."
    }

