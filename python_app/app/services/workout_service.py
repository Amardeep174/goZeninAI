
import json
from app.services.groq_client import groq_client


def generate_workout(profile, preferences=None):
    preferences = preferences or {}

    prompt = f"""
Create a personalized weekly workout plan for goZeninAI.

USER PROFILE:
Age: {profile.get("age")}
Height: {profile.get("height")} cm
Weight: {profile.get("weight")} kg
Goal: {profile.get("goal")}
Experience: {profile.get("level")}
Training days per week: {profile.get("days")}
Workout location: {profile.get("location")}

Weekly workout split:
{json.dumps(profile.get("weeklySplit", {}), indent=2)}

PREFERENCES:
{preferences}

RULES:
1. Follow the user's weekly workout split EXACTLY.
2. Every exercise must directly target one of the muscle groups selected for that day.
3. Do not include unrelated exercises or additional muscle groups.
4. Never assign exercises to a Rest Day.
5. If a day is marked Rest Day or has no selected muscle groups, make it a recovery day.
6. Create exactly the requested number of training days.
7. Include exercises with sets, reps and rest_seconds.
8. Include warmup and cooldown instructions for training days.
9. Make exercises appropriate for the user's experience, workout location and available equipment.
10. Avoid unsafe or excessive training volume.
11. Give each workout a unique title.
12. Return all seven days in Monday-to-Sunday order.

Return ONLY valid JSON in this exact structure:

{{
  "weekly_plan": [
    {{
      "day": "Monday",
      "is_rest_day": false,
      "title": "Upper Body Strength",
      "warmup": ["5 minutes light cardio"],
      "exercises": [
        {{
          "name": "Push Ups",
          "sets": 3,
          "reps": "10-12",
          "rest_seconds": 60
        }}
      ],
      "cooldown": ["Gentle chest stretch"]
    }}
  ]
}}

For rest days, use an empty exercises array and suitable recovery guidance.
Return all seven days in Monday-to-Sunday order.
"""

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a safety-conscious fitness coach. "
                    "Return only valid JSON without Markdown."
                )
            },
            {"role": "user", "content": prompt}
        ],
        temperature=0.4,
        max_tokens=4000
    )

    content = response.choices[0].message.content.strip()

    if content.startswith("```"):
        content = content.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    try:
        workout = json.loads(content)
    except json.JSONDecodeError as error:
        raise ValueError("AI returned an invalid workout format.") from error

    if not isinstance(workout.get("weekly_plan"), list):
        raise ValueError("AI workout is missing its weekly schedule.")

    if len(workout["weekly_plan"]) != 7:
        raise ValueError("AI workout must contain all seven days.")

    weekly_split = profile.get("weeklySplit", {})

    for day_plan in workout["weekly_plan"]:
        day = day_plan["day"]
        selected = weekly_split.get(day, [])

    expected_rest = (
        not selected or "Rest Day" in selected
    )

    if day_plan.get("is_rest_day") != expected_rest:
        raise ValueError(f"AI generated an incorrect schedule for {day}.")

    for exercise in day_plan.get("exercises", []):
        exercise["completed"] = False

    return workout
