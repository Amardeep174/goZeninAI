
import json
from app.services.groq_client import groq_client


def generate_nutrition_plan(profile):
    prompt = f"""
    Create a personalized daily nutrition plan using this profile.

    Age: {profile.get('age', 'Not provided')}
    Height: {profile.get('height', 'Not provided')} cm
    Weight: {profile.get('weight', 'Not provided')} kg
    Fitness goal: {profile.get('goal', 'Not provided')}
    Experience: {profile.get('level', 'Not provided')}
    Workout days: {profile.get('days', 'Not provided')}
    Diet preference: {profile.get('diet', 'Not provided')}

    Dietary restrictions:
- If the diet preference is vegetarian, suggest ONLY vegetarian foods.
- Do NOT include chicken, meat, fish, seafood, eggs or gelatin.
- Dairy products such as milk, paneer, curd and cheese are allowed.
- Prefer affordable Indian vegetarian foods such as dal, rajma, chole, paneer, soy chunks, rice, roti and vegetables.
- If the diet preference is non-vegetarian, suitable vegetarian and non-vegetarian foods may be suggested.
- Always strictly follow the user's selected diet preference.

    REQUIREMENTS:
    - Recommend practical, affordable Indian meals.
    - Respect the user's diet preference.
    - Include realistic food portions.
    - Provide breakfast, lunch, evening snack and dinner.
    - Include calories, protein, carbohydrates and fats.
    - Set reasonable daily nutrition targets.
    - Avoid extreme diets and unrealistic calorie targets.
    - Do not recommend supplements as necessary.

    Return ONLY valid JSON in this structure:

    {{
      "daily_targets": {{
        "calories": 2200,
        "protein": 100,
        "carbs": 280,
        "fats": 70
      }},
      "meals": [
        {{
          "meal_type": "Breakfast",
          "name": "Meal name",
          "foods": ["Food item with portion"],
          "calories": 400,
          "protein": 20,
          "carbs": 50,
          "fats": 12
        }}
      ]
    }}

    Include all four meals. Nutrition values should be estimates.
    """

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
            reasoning_effort="low",
        messages=[
            {
                "role": "system",
                "content": "You are a professional nutrition planning assistant. Return valid JSON only."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.4,
        max_tokens=4000
    )

    message = response.choices[0].message
    print("GROQ FINISH REASON:", response.choices[0].finish_reason)
    print("GROQ RESPONSE LENGTH:", len(message.content or ""))
    result = (message.content or "").strip()

    if not result:
        print("GROQ EMPTY RESPONSE. Finish reason:", response.choices[0].finish_reason)
        raise ValueError("Groq returned an empty response.")

    if result.startswith("```"):
        result = result.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    try:
        return json.loads(result)
    except json.JSONDecodeError as e:
        print("GROQ INVALID JSON:", repr(result))
        raise ValueError("Groq returned invalid JSON.") from e



def estimate_food_nutrition(food_name, portion):
    prompt = f"""
    Estimate nutrition for:
    Food: {food_name}
    Portion: {portion}

    Return these fields:
    food_name, portion, calories, protein, carbs, fats.

    Use realistic estimates.
    Calories must be kcal.
    Protein, carbs and fats must be grams.
    All nutrition values must be numbers.
    """

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
        reasoning_effort="low",
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": "Return one valid JSON object containing food_name, portion, calories, protein, carbs and fats. Use numeric nutrition values."
            },
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_tokens=1000
    )

    result = (response.choices[0].message.content or "").strip()

    if not result:
        raise ValueError("Groq returned an empty food estimate.")

    try:
        data = json.loads(result)

        required = ["food_name", "portion", "calories", "protein", "carbs", "fats"]

        if not all(key in data for key in required):
            raise ValueError("Missing nutrition fields.")

        for key in ["calories", "protein", "carbs", "fats"]:
            data[key] = float(data[key])
            if data[key] < 0:
                raise ValueError("Nutrition values cannot be negative.")

        return data

    except (json.JSONDecodeError, TypeError, ValueError) as e:
        print("FOOD ESTIMATE PARSING ERROR:", repr(e))
        print("GROQ FOOD RESPONSE:", repr(result))
        raise ValueError("Invalid food nutrition response.") from e

    prompt = f"""
    Estimate the nutrition values for this food.

    Food: {food_name}
    Portion: {portion}

    Return ONLY valid JSON:
    {{
        "food_name": "{food_name}",
        "portion": "{portion}",
        "calories": 250,
        "protein": 10,
        "carbs": 30,
        "fats": 8
    }}

    Rules:
    - Estimate realistic nutrition values for the specified portion.
    - Use calories in kcal and macros in grams.
    - Return numbers, not strings.
    - Do not include markdown or explanations.
    """

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
        reasoning_effort="low",
        messages=[
            {
                "role": "system",
                "content": "You are a food nutrition estimation assistant. Return valid JSON only."
            },
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_tokens=1000
    )

    result = (response.choices[0].message.content or "").strip()

    if not result:
        raise ValueError("Groq returned an empty food estimate.")

    if result.startswith("```"):
        result = result.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    try:
        return json.loads(result)
    except json.JSONDecodeError:
        print("INVALID FOOD ESTIMATE JSON:", repr(result))
        raise ValueError("Groq returned invalid food nutrition JSON.")
