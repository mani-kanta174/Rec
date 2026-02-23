from agent.state import RecruitingState
from agent.nodes.interview.voice_interviewer import active_sessions

def ai_interview_node(state: RecruitingState) -> dict:
    """
    Acts as the synchronization point for the Live Voice Interviews.
    It checks the active_sessions in memory (managed by voice_interviewer.py / WebSocket).
    If a candidate's live interview is completed, it extracts their final evaluation JSON 
    and appends it to the interview_results state.
    """
    print("--- NODE: AI INTERVIEW SYNCHRONIZATION ---")
    
    evaluated_candidates = state.get("evaluated_candidates", [])
    interview_results = state.get("interview_results", [])
    
    # We only care about candidates that successfully passed outreach
    for evaluated in evaluated_candidates:
        recommendation = evaluated.get("recommendation", "").upper()
        if recommendation in ["HIRE", "HOLD"]:
            
            # Recreate the deterministic Candidate ID used by the React Mock DB
            filename = evaluated.get("filename")
            candidate_id = str(hash(filename) % 1000)
            
            # Check if this candidate has an active/completed Live Voice Session
            session = active_sessions.get(candidate_id)
            
            # Only process if they actually completed the 5-question limit interview
            if session and session.get("completed", False) and len(session.get("scores", [])) > 0:
                print(f"   -> [Interview Completed]: {evaluated.get('candidate_name', 'Unknown')}")
                
                # The voice_interviewer appends the final JSON dict into `scores`
                final_eval = session["scores"][-1]
                
                # Format for the Ranker node downstream
                interview_data = {
                    "candidate_id": int(candidate_id),
                    "filename": filename,
                    "candidate_name": evaluated.get("candidate_name", "Unknown Candidate"),
                    "round_name": "Live Voice Interview",
                    "total_score": final_eval.get("total_score", 0),
                    "strengths": final_eval.get("strengths", ""),
                    "weaknesses": final_eval.get("weaknesses", ""),
                    "recommendation": final_eval.get("recommendation", "No Hire")
                }
                
                # Prevent duplicates if graph is re-run
                if not any(res.get("candidate_id") == int(candidate_id) for res in interview_results):
                    interview_results.append(interview_data)
            else:
                print(f"   -> [Waiting]: {evaluated.get('candidate_name', 'Unknown')} has not completed their Live Interview yet.")
                
    return {"interview_results": interview_results}
