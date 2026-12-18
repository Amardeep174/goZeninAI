
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.routes.auth import get_current_user
from app.database import nutrition_plans_collection
from app.services.nutrition_service import generate_nutrition_plan
from pydantic import BaseModel, Field
from bson import ObjectId
from app.database import food_logs_collection, nutrition_goals_collection
from app.services.nutrition_service import estimate_food_nutrition

class FoodEstimateRequest(BaseModel):
    food_name: str = Field(min_length=2, max_length=100)
    portion: str = Field(min_length=1, max_length=100)


class FoodLogRequest(BaseModel):
    food_name: str = Field(min_length=2, max_length=100)
    portion: str = Field(min_length=1, max_length=100)
    calories: float = Field(ge=0, le=10000)
    protein: float = Field(ge=0, le=500)
    carbs: float = Field(ge=0, le=1000)
    fats: float = Field(ge=0, le=500)

class FoodLogUpdateRequest(BaseModel):
    food_name: str = Field(min_length=1, max_length=100)
    portion: str = Field(min_length=1, max_length=100)

class NutritionGoalsRequest(BaseModel):
    calories: float = Field(gt=0, le=10000)
    protein: float = Field(ge=0, le=500)
    carbs: float = Field(ge=0, le=1000)
    fats: float = Field(ge=0, le=500)

router = APIRouter(prefix="/nutrition", tags=["Nutrition"])


@router.post("/generate")
def create_nutrition_plan(current_user: dict = Depends(get_current_user)):
    try:
        profile = current_user.get("onboarding", {})

        if not profile:
            raise HTTPException(
                status_code=400,
                detail="Please complete your fitness profile first."
            )

        plan = generate_nutrition_plan(profile)

        if profile.get("diet", "").lower() == "vegetarian":
            forbidden = [
                "chicken", "mutton", "beef", "pork", "fish",
                "seafood", "egg", "eggs", "prawn", "shrimp"
            ]

            foods = " ".join(
                str(item)
                for meal in plan.get("meals", [])
                for item in meal.get("foods", [])
            ).lower()

            if any(food in foods for food in forbidden):
                raise HTTPException(
                    status_code=502,
                    detail="AI returned food outside your vegetarian preference. Please generate again."
                )

        document = {
            "user_id": current_user["_id"],
            "plan": plan,
            "created_at": datetime.now(timezone.utc)
        }

        nutrition_plans_collection.insert_one(document)

        return {
            "message": "Nutrition plan generated successfully.",
            "plan": plan
        }

    except HTTPException:
        raise
    except Exception as e:
        print("NUTRITION GENERATION ERROR:", repr(e))
        raise HTTPException(
            status_code=502,
            detail="Could not generate your nutrition plan. Please try again."
    )


@router.get("/plan")
def get_nutrition_plan(current_user: dict = Depends(get_current_user)):
    saved_plan = nutrition_plans_collection.find_one(
        {"user_id": current_user["_id"]},
        sort=[("created_at", -1)]
    )

    if not saved_plan:
        return {"plan": None}

    return {
        "plan": saved_plan["plan"],
        "created_at": saved_plan["created_at"]
    }

@router.post("/estimate-food")
def estimate_food(
    data: FoodEstimateRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        estimate = estimate_food_nutrition(
            data.food_name,
            data.portion
        )
        return {"estimate": estimate}

    except Exception as e:
        print("FOOD ESTIMATION ERROR:", repr(e))
        raise HTTPException(
            status_code=502,
            detail="Could not estimate food nutrition. Please try again."
        )

@router.post("/food-log")
def add_food_log(
    data: FoodLogRequest,
    current_user: dict = Depends(get_current_user)
):
    food_entry = {
        "user_id": current_user["_id"],
        "food_name": data.food_name,
        "portion": data.portion,
        "calories": data.calories,
        "protein": data.protein,
        "carbs": data.carbs,
        "fats": data.fats,
        "date": datetime.now(timezone.utc).date().isoformat(),
        "created_at": datetime.now(timezone.utc)
    }

    food_logs_collection.insert_one(food_entry)

    return {
        "message": "Food logged successfully.",
        "food": {
    "id": str(food_entry["_id"]),
    "food_name": food_entry["food_name"],
    "portion": food_entry["portion"],
    "calories": food_entry["calories"],
    "protein": food_entry["protein"],
    "carbs": food_entry["carbs"],
    "fats": food_entry["fats"],
    "date": food_entry["date"]
}
    }

@router.get("/food-log/today")
def get_today_food_logs(
    current_user: dict = Depends(get_current_user)
):
    today = datetime.now(timezone.utc).date().isoformat()

    logs = list(food_logs_collection.find({
        "user_id": current_user["_id"],
        "date": today
    }))

    totals = {
        "calories": sum(item["calories"] for item in logs),
        "protein": sum(item["protein"] for item in logs),
        "carbs": sum(item["carbs"] for item in logs),
        "fats": sum(item["fats"] for item in logs)
    }

    foods = [
        {
            "id": str(item["_id"]),
            "food_name": item["food_name"],
            "portion": item["portion"],
            "calories": item["calories"],
            "protein": item["protein"],
            "carbs": item["carbs"],
            "fats": item["fats"]
        }
        for item in logs
    ]

    return {
        "date": today,
        "foods": foods,
        "totals": totals
    }    

@router.patch("/food-log/{food_id}")
def update_food_log(
    food_id: str,
    data: FoodLogUpdateRequest,
    current_user: dict = Depends(get_current_user)
):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=400, detail="Invalid food ID.")

    existing_food = food_logs_collection.find_one({
        "_id": ObjectId(food_id),
        "user_id": current_user["_id"]
    })

    if not existing_food:
        raise HTTPException(status_code=404, detail="Food entry not found.")

    try:
        estimate = estimate_food_nutrition(data.food_name, data.portion)

        food_logs_collection.update_one(
            {"_id": ObjectId(food_id), "user_id": current_user["_id"]},
            {"$set": {
                "food_name": data.food_name,
                "portion": data.portion,
                "calories": estimate["calories"],
                "protein": estimate["protein"],
                "carbs": estimate["carbs"],
                "fats": estimate["fats"]
            }}
        )

        return {"message": "Food updated successfully."}

    except Exception as e:
        print("FOOD UPDATE ERROR:", repr(e))
        raise HTTPException(status_code=502, detail="Could not update food.")

@router.delete("/food-log/{food_id}")
def delete_food_log(
    food_id: str,
    current_user: dict = Depends(get_current_user)
    ):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=400, detail="Invalid food ID.")

    result = food_logs_collection.delete_one({
        "_id": ObjectId(food_id),
        "user_id": current_user["_id"]
    })

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Food entry not found.")

    return {"message": "Food removed successfully."}


@router.get("/goals")
def get_nutrition_goals(
    current_user: dict = Depends(get_current_user)
):
    saved_goals = nutrition_goals_collection.find_one({
        "user_id": current_user["_id"]
    })

    if not saved_goals:
        return {"goals": None}

    return {
        "goals": {
            "calories": saved_goals["calories"],
            "protein": saved_goals["protein"],
            "carbs": saved_goals["carbs"],
            "fats": saved_goals["fats"]
        }
    }


@router.put("/goals")
def save_nutrition_goals(
    data: NutritionGoalsRequest,
    current_user: dict = Depends(get_current_user)
):
    goals = data.model_dump()

    nutrition_goals_collection.update_one(
        {"user_id": current_user["_id"]},
        {
            "$set": {
                **goals,
                "user_id": current_user["_id"],
                "updated_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    return {
        "message": "Daily nutrition goals saved successfully.",
        "goals": goals
    }
