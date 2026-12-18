
import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()


def send_verification_email(recipient: str, otp: str):
    message = EmailMessage()

    message["Subject"] = "Verify your goZeninAI account"
    message["From"] = (
        f'{os.getenv("BREVO_SENDER_NAME", "goZeninAI")} '
        f'<{os.getenv("BREVO_SENDER_EMAIL")}>'
    )
    message["To"] = recipient

    message.set_content(f"""
Welcome to goZeninAI!

Your email verification code is:

{otp}

This code expires in 10 minutes.

If you did not request this code, please ignore this email.

— goZeninAI Team
""")

    try:
        with smtplib.SMTP(
            os.getenv("BREVO_SMTP_SERVER"),
            int(os.getenv("BREVO_SMTP_PORT", "587"))
        ) as server:

            server.starttls()
            server.login(
                os.getenv("BREVO_SMTP_LOGIN"),
                os.getenv("BREVO_SMTP_KEY")
            )
            server.send_message(message)

        return True

    except Exception:
        raise RuntimeError("Unable to send verification email.")
