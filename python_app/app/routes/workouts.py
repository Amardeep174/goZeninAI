
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from bson import ObjectId

from app.database import workouts_collection
from app.services.workout_service import generate_workout
from app.routes.auth import get_current_user

router = APIRouter(prefix="/workouts", tags=["Workouts"])


class WorkoutRequest(BaseModel):
    preferences: dict = Field(default_factory=dict)


@router.post("/generate")
def create_workout(
    data: WorkoutRequest,
    current_user: dict = Depends(get_current_user)
):
    profile = current_user.get("onboarding", {})

    if not profile:
        raise HTTPException(
            status_code=400,
            detail="Please complete your fitness profile first."
        )

    try:
        workout = generate_workout(
            profile=profile,
            preferences=data.preferences
        )

        user_id = current_user["_id"]

        document = {
            "user_id": user_id,
            "weekly_plan": workout["weekly_plan"],
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }

        result = workouts_collection.insert_one(document)

        return {
            "message": "Weekly workout generated and saved successfully.",
            "workout_id": str(result.inserted_id),
            "workout": {
                "weekly_plan": workout["weekly_plan"]
            }
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Workout generation or saving failed. Please try again."
        )

class ExerciseCompletionRequest(BaseModel):
    day: str
    exercise_index: int = Field(ge=0)
    completed: bool = True

class StartWorkoutRequest(BaseModel):
    day: str


@router.post("/start")
def start_workout(
    data: StartWorkoutRequest,
    current_user: dict = Depends(get_current_user)
):
    workout = workouts_collection.find_one(
        {"user_id": current_user["_id"]},
        sort=[("created_at", -1)]
    )

    if not workout:
        raise HTTPException(
            status_code=404,
            detail="No weekly workout found."
        )

    weekly_plan = workout.get("weekly_plan", [])

    day_plan = next(
        (item for item in weekly_plan
         if item["day"].lower() == data.day.lower()),
        None
    )

    if not day_plan:
        raise HTTPException(status_code=404, detail="Workout day not found.")

    if day_plan.get("is_rest_day"):
        raise HTTPException(status_code=400, detail="This is a rest day.")

    if not day_plan.get("started_at"):
        day_plan["started_at"] = datetime.now(timezone.utc)
        day_plan["status"] = "in_progress"

        workouts_collection.update_one(
            {"_id": workout["_id"]},
            {
                "$set": {
                    "weekly_plan": weekly_plan,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

    return {
        "message": "Workout started.",
        "day": day_plan["day"],
        "status": day_plan.get("status", "in_progress")
    }

@router.patch("/complete-exercise")
def complete_exercise(
    data: ExerciseCompletionRequest,
    current_user: dict = Depends(get_current_user)
):
    workout = workouts_collection.find_one(
        {"user_id": current_user["_id"]},
        sort=[("created_at", -1)]
    )

    if not workout:
        raise HTTPException(
            status_code=404,
            detail="No weekly workout found."
        )

    weekly_plan = workout.get("weekly_plan", [])

    day_plan = next(
        (item for item in weekly_plan
         if item["day"].lower() == data.day.lower()),
        None
    )

    if not day_plan:
        raise HTTPException(status_code=404, detail="Workout day not found.")

    exercises = day_plan.get("exercises", [])

    if data.exercise_index >= len(exercises):
        raise HTTPException(status_code=404, detail="Exercise not found.")

    exercises[data.exercise_index]["completed"] = data.completed

    completed_count = sum(
        1 for exercise in exercises
        if exercise.get("completed", False)
    )

    day_completed = (
        len(exercises) > 0 and completed_count == len(exercises)
    )

    day_plan["status"] = "completed" if day_completed else "in_progress"

    if day_completed:
        day_plan["completed_at"] = datetime.now(timezone.utc)
    else:
        day_plan.pop("completed_at", None)

    workouts_collection.update_one(
        {"_id": workout["_id"]},
        {
            "$set": {
                "weekly_plan": weekly_plan,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    

    return {
        "message": "Exercise progress updated.",
        "completed_exercises": completed_count,
        "total_exercises": len(exercises),
        "day_completed": day_completed
    }

@router.get("/weekly")
def get_weekly_workout(
    current_user: dict = Depends(get_current_user)
):
    workout = workouts_collection.find_one(
        {"user_id": current_user["_id"]},
        sort=[("created_at", -1)]
    )

    if not workout:
        return {
            "message": "No weekly workout found.",
            "workout": None
        }

    return {
        "workout_id": str(workout["_id"]),
        "workout": {
            "weekly_plan": workout["weekly_plan"]
        }
    }

@router.get("/progress")
def get_workout_progress(
    current_user: dict = Depends(get_current_user)
):
    workout = workouts_collection.find_one(
        {"user_id": current_user["_id"]},
        sort=[("created_at", -1)]
    )

    if not workout:
        raise HTTPException(
            status_code=404,
            detail="No weekly workout found."
        )

    weekly_plan = workout.get("weekly_plan", [])

    training_days = [
        day for day in weekly_plan
        if not day.get("is_rest_day", False)
    ]

    completed_days = sum(
        1 for day in training_days
        if day.get("status") == "completed"
    )

    total_exercises = sum(
        len(day.get("exercises", []))
        for day in training_days
    )

    completed_exercises = sum(
        1 for day in training_days
        for exercise in day.get("exercises", [])
        if exercise.get("completed", False)
    )

    percentage = round(
        completed_exercises / total_exercises * 100
    ) if total_exercises else 0

    return {
        "total_training_days": len(training_days),
        "completed_days": completed_days,
        "total_exercises": total_exercises,
        "completed_exercises": completed_exercises,
        "completion_percentage": percentage
    }