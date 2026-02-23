import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()
sender_email = os.getenv("SENDER_EMAIL")
sender_password = os.getenv("SENDER_PASSWORD")

if not sender_email or not sender_password:
    print("Credentials missing in .env")
else:
    print(f"Loaded email: {sender_email}")
    try:
        msg = EmailMessage()
        msg.set_content("This is a test email")
        msg['Subject'] = "Test Email"
        msg['From'] = sender_email
        msg['To'] = sender_email 
        
        # Try port 587
        with smtplib.SMTP('smtp.gmail.com', 587) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.login(sender_email, sender_password)
            smtp.send_message(msg)
        print("Success! Email sent via port 587.")
    except Exception as e:
        print(f"SMTP Error: {e}")
