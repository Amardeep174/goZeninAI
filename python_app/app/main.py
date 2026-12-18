from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from app.database import test_database_connection
from app.routes.auth import router as auth_router
from app.routes.workouts import router as workout_router
from app.routes.chat import router as chat_router
from app.routes.nutrition import router as nutrition_router

app = FastAPI(
    title="goZeninAI",
    description="AI Fitness and Nutrition Coach",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register authentication routes
app.include_router(auth_router)

# Register workout router
app.include_router(workout_router)

# Register AI chatbot router
app.include_router(chat_router)

# Register nutrition router
app.include_router(nutrition_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to goZeninAI Python API!"
    }


@app.get("/health/database")
def database_health():
    connected = test_database_connection()

    return {
        "database": "connected" if connected else "disconnected"
    }
