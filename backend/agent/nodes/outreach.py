import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from agent.state import RecruitingState
from schema.models import OutreachLog

def send_real_email(to_email: str, subject: str, body: str) -> bool:
    """Attempts to send a real email via SMTP. Returns True if successful."""
    load_dotenv(override=True)
    sender_email = os.getenv("SENDER_EMAIL")
    sender_password = os.getenv("SENDER_PASSWORD")
    
    if not sender_email or not sender_password:
        print(f"   [SMTP MOCK] Credentials missing in .env. Would have sent to {to_email}: {subject}")
        return False
        
    try:
        msg = EmailMessage()
        msg.set_content(body)
        msg['Subject'] = subject
        msg['From'] = sender_email
        msg['To'] = to_email
        
        # Defaulting to Gmail's SMTP server for demonstration with a 5-second timeout
        with smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=5) as smtp:
            smtp.login(sender_email, sender_password)
            smtp.send_message(msg)
        return True
    except Exception as e:
        print(f"   [SMTP ERROR] Failed to send email to {to_email}: {e}")
        return False

def outreach_candidates_node(state: RecruitingState) -> dict:
    """
    Drafts and actually sends personalized outreach messages (Email/LinkedIn)
    to candidates using smtplib.
    """
    print("--- NODE: OUTREACH TO MATCHED CANDIDATES ---")
    
    jd_text = state.get("jd_text", "")
    evaluated_candidates = state.get("evaluated_candidates", [])
    outreach_logs = []
    
    if not evaluated_candidates:
        print("No candidates available for outreach.")
        return {"outreach_logs": outreach_logs}

    # Setup LLM for drafting personalized outreach
    llm = ChatOpenAI(model="gpt-4o", temperature=0.4)
    structured_llm = llm.with_structured_output(OutreachLog)
    
    for candidate in evaluated_candidates:
        filename = candidate.get("filename", "Unknown")
        recommendation = candidate.get("recommendation", "")
        candidate_email = candidate.get("candidate_email", "")
        
        print(f"Drafting outreach for {filename} ({recommendation})...")
        
        if recommendation.upper() in ["HIRE", "HOLD"]:
            # Acceptance / Interview Invite
            prompt = ChatPromptTemplate.from_messages([
                ("system", "You are an expert Executive Recruiter. Draft a highly personalized, professional email inviting the candidate to an AI Technical Interview. Mention a specific strength from their evaluation: {candidate_justification}. Make sure to explicitly state 'Your resume is short listed'. You must generate and include the following exact technical platform link in the email body: http://localhost:5173/LiveInterview and pick a random date/time for the interview next week. Set status to 'Interview Invited', and fill out the 'meeting_link' field as 'http://localhost:5173/LiveInterview' and 'meeting_time' accurately."),
                ("user", "Job Description:\n{jd_text}\n\nCandidate File: {filename}\nDraft the invite.")
            ])
            chain = prompt | structured_llm
            result = chain.invoke({
                "jd_text": jd_text,
                "filename": filename,
                "candidate_justification": candidate.get("justification", "Strong candidate.")
            })
            log = result.model_dump()
            log["filename"] = filename
            
            # Send real email
            if candidate_email and candidate_email.lower() != "none" and "@" in candidate_email:
                success = send_real_email(candidate_email, log["subject"], log["message_body"])
                log["status"] = "Invite Sent (SMTP)" if success else "Invite Sent (Mock)"
            else:
                log["status"] = "Invite Sent (No Email Extracted)"
            
        else:
            # Rejection
            prompt = ChatPromptTemplate.from_messages([
                ("system", "You are an expert Executive Recruiter. Draft a polite, professional rejection email. Mention one specific skill gap ({candidate_justification}) as constructive feedback. Make sure to explicitly state 'Your resume is rejected'. Set status to 'Rejected'."),
                ("user", "Job Description:\n{jd_text}\n\nCandidate File: {filename}\nDraft the rejection email.")
            ])
            chain = prompt | structured_llm
            result = chain.invoke({
                "jd_text": jd_text,
                "filename": filename,
                "candidate_justification": candidate.get("justification", "Missing skills.")
            })
            log = result.model_dump()
            log["filename"] = filename
            
            # Send real email
            if candidate_email and candidate_email.lower() != "none" and "@" in candidate_email:
                success = send_real_email(candidate_email, log["subject"], log["message_body"])
                log["status"] = "Rejection Sent (SMTP)" if success else "Rejection Sent (Mock)"
            else:
                log["status"] = "Rejection Sent (No Email Extracted)"
            
        outreach_logs.append(log)
        print(f"   ✓ Generated {log['channel']} outreach. Status Tracking: {log['status']}")
            
    return {"outreach_logs": outreach_logs}
