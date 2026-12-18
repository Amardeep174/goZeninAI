
import os
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from .env file")

# Connect to MongoDB Atlas
client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=10000
)

# Select existing database
db = client["forgeai"]

# Users collection
users_collection = db["users"]

# Workouts collection
workouts_collection = db["workouts"]

# Nutrition collections
nutrition_plans_collection = db["nutrition_plans"]
food_logs_collection = db["food_logs"]
nutrition_goals_collection = db["nutrition_goals"]


def test_database_connection():
    try:
        client.admin.command("ping")
        print("MongoDB connected successfully!")
        return True
    except Exception as error:
        print("MongoDB connection failed:", error)
        return False
