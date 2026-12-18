
from app.services.groq_client import groq_client

try:
    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "user",
                "content": "Create a simple 3-day beginner workout plan."
            }
        ]
    )

    print("Groq connection successful!")
    print(response.choices[0].message.content)

except Exception as error:
    print("Groq connection failed:")
    print(error)
