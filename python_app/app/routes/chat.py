
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

from app.routes.auth import get_current_user
from app.services.groq_client import groq_client

router = APIRouter(prefix="/chat", tags=["AI Chat"])


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)


@router.post("/")
def chat_with_ai(
    data: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        profile = current_user.get("onboarding", {})

        name = current_user.get("name", "Athlete")

        profile_context = f"""
        User name: {name}
        Age: {profile.get('age', 'Not provided')}
        Height: {profile.get('height', 'Not provided')} cm
        Weight: {profile.get('weight', 'Not provided')} kg
        Fitness goal: {profile.get('goal', 'Not provided')}
        Experience: {profile.get('level', 'Not provided')}
        Workout days: {profile.get('days', 'Not provided')}
        Workout location: {profile.get('location', 'Not provided')}
        Diet preference: {profile.get('diet', 'Not provided')}
        """

        system_prompt = f"""
        You are goZenin AI Coach, a friendly and knowledgeable
        fitness and nutrition assistant.

        PERSONAL FITNESS PROFILE:
        {profile_context}

        YOUR RESPONSIBILITIES:
        1. Give helpful workout and exercise guidance.
        2. Suggest nutrition and meal ideas.
        3. Help with muscle gain, weight loss and fitness goals.
        4. Explain exercises, sets, repetitions and recovery.
        5. Personalize suggestions using the user's profile.
        6. Ask questions when important information is missing.

        SAFETY RULES:
        - Never diagnose medical conditions.
        - Never recommend dangerous diets or extreme exercise.
        - Advise users to stop if they experience pain.
        - Recommend professional medical advice when appropriate.
        - Never invent information about the user's activity.

        Keep responses friendly, clear and practical.
        Use headings and bullet points when useful.
        """

        messages = [
            {"role": "system", "content": system_prompt}
        ]

        for item in data.history[-10:]:
            messages.append({
                "role": item.role,
                "content": item.content
            })

        messages.append({
            "role": "user",
            "content": data.message
        })

        response = groq_client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=messages,
            temperature=0.7,
            max_tokens=1000
        )

        answer = response.choices[0].message.content

        return {
            "reply": answer
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI Coach is temporarily unavailable. Please try again."
        )

@router.post("/daily-coach")
def daily_coach(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    try:
        profile = current_user.get("onboarding", {})

        prompt = f"""
        You are goZenin AI, a personalized fitness coach.

        USER PROFILE:
        Name: {current_user.get("name", "Athlete")}
        Goal: {profile.get("goal", "Not provided")}
        Experience: {profile.get("level", "Not provided")}
        Diet: {profile.get("diet", "Not provided")}

        TODAY'S WORKOUT:
        {data}

        INSTRUCTIONS:
        1. Understand whether today is a training or rest day.
        2. Consider the selected muscle groups.
        3. Consider completed and remaining exercises.
        4. Give personalized, encouraging advice.
        5. For rest days, focus on recovery.
        6. Never invent completed activities.
        7. Keep your response between 40 and 80 words.
        """

        response = groq_client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "system",
                    "content": "You are a friendly and safety-conscious fitness coach."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=200
        )

        return {
            "message": response.choices[0].message.content.strip()
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI Coach is temporarily unavailable."
        )