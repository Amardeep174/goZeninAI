
from fastapi import FastAPI
from app.database import test_database_connection
from app.routes.auth import router as auth_router

app = FastAPI(
    title="goZeninAI",
    description="AI Fitness and Nutrition Coach",
    version="1.0.0"
)

# Register authentication routes
app.include_router(auth_router)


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
