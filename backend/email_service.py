
import os
import smtplib
from dotenv import load_dotenv
from email.message import EmailMessage

load_dotenv()


def send_email(recipient: str, subject: str, body: str, html_body: str | None = None):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if not all([smtp_host, smtp_email, smtp_password]):
        return {
            "success": False,
            "message": "Email configuration is incomplete."
        }

    if not recipient or not subject or not body:
        return {
            "success": False,
            "message": "Recipient, subject and message body are required."
        }

    recipient = recipient.strip()

    message = EmailMessage()
    message["From"] = smtp_email
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)

    if html_body:
        message.add_alternative(html_body, subtype="html")

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
            server.starttls()
            server.login(smtp_email, smtp_password)

            refused_recipients = server.send_message(message)

            if refused_recipients:
                print("EMAIL RECIPIENT REFUSED:", refused_recipients)
                return {
                    "success": False,
                    "message": "The email server refused the recipient address."
                }

        return {
            "success": True,
            "message": "Email accepted by the SMTP server."
        }

    except Exception as error:
        print("EMAIL SENDING ERROR:", repr(error))
        return {
            "success": False,
            "message": "Unable to send email. Check the SMTP configuration and recipient address."
        }
