import json
from agent.graph import build_recruiting_graph

if __name__ == "__main__":
    # Sample Job Description
    sample_jd = """
    Job Title: Senior Backend Engineer (Remote)
    
    About the Role:
    We are looking for an experienced Senior Backend Engineer to join our core platform team. 
    You will be designing and building scalable microservices and APIs that power our recruiting platform.

    Requirements (Must-Haves):
    - 5+ years of experience in software engineering.
    - Strong proficiency in Python and FastAPI or Django.
    - Experience with relational databases like PostgreSQL.
    - Hands-on experience with Docker and Kubernetes.
    - Solid understanding of system design and distributed systems.

    Location:
    Fully Remote
    """
    
    # Build Graph
    pipeline = build_recruiting_graph()
    
    # Initial State
    initial_state = {
        "jd_text": sample_jd,
        "extracted_jd": None,
        "sourced_candidates": [],
        "evaluated_candidates": []
    }
    
    print("Starting AI Recruiting Pipeline (LangGraph)...\n")
    try:
        final_state = pipeline.invoke(initial_state)
        
        print("\n===========================================")
        print("          PIPELINE EXECUTION COMPLETE        ")
        print("===========================================\n")
        
        print(f"✅ Extracted JD Fields: {len(final_state.get('extracted_jd', {}).keys())}")
        print(f"✅ Sourced Candidates: {len(final_state.get('sourced_candidates', []))}")
        print(f"✅ Evaluated Candidates: {len(final_state.get('evaluated_candidates', []))}")
        print(f"✅ Outreach Messages Drafted: {len(final_state.get('outreach_logs', []))}")
        print(f"✅ Candidate Responses Handled: {len(final_state.get('handled_responses', []))}")
        print(f"✅ AI Interviews Conducted: {len(final_state.get('interview_results', []))}")
        print(f"✅ Final Ranking Available: {'Yes' if final_state.get('final_ranking') else 'No'}\n")
        
        print("--- 🏆 MATCHING RESULTS BOARD 🏆 ---")
        for idx, candidate in enumerate(final_state.get("evaluated_candidates", []), 1):
            print(f"[{idx}] {candidate['filename']}")
            print(f"    Match Score   : {candidate['match_score']}/100")
            print(f"    Semantic Sim. : {candidate['similarity_score']}")
            print(f"    Skill Gaps    : {', '.join(candidate['skill_gap']) if candidate['skill_gap'] else 'None'}")
            print(f"    Recommendation: {candidate['recommendation']}")
            print(f"    Justification : {candidate['justification']}\n")
            
        if final_state.get("outreach_logs"):
            print("--- ✉️  OUTREACH CAMPAIGNS ✉️  ---")
            for log in final_state.get("outreach_logs", []):
                print(f"To: {log['filename']} | Channel: {log['channel']} | Status: {log['status']}")
                print(f"Subject: {log['subject']}")
                print(f"Message:\n{log['message_body']}\n")
                print("-" * 40)
                
        if final_state.get("handled_responses"):
            print("--- 💬 RESPONSE HANDLING DECK 💬 ---")
            for response in final_state.get("handled_responses", []):
                print(f"Candidate: {response['filename']}")
                print(f"Raw Reply: '{response['raw_reply']}'")
                print(f">> Categorized Intent: [{response['intent']}]")
                print(f">> Next Automated Action: [{response['next_action']}]\n")
                print("-" * 40)
                
        if final_state.get("interview_results"):
            print("--- 🎙️  AI INTERVIEW TRANSCRIPTS & SCORING 🎙️  ---")
            for interview in final_state.get("interview_results", []):
                print(f"Candidate: {interview['filename']}")
                print(f"\n[Interviewer Agent]")
                print(f"   Q: {interview['question_asked']}")
                print(f"\n[Mocked Candidate]")
                print(f"   A: {interview['mock_answer']}")
                print(f"\n[Evaluator Agent]")
                print(f"   Technical Score: {interview['technical_score']}/100")
                print(f"   Comm. Score: {interview['communication_score']}/100")
                print(f"   Feedback: {interview['evaluator_feedback']}")
                print(f"\n[Decision Agent]")
                print(f"   🔥 FINAL RULING: {interview['decision'].upper()} (Aggregate: {interview['final_score']}/100)")
                print(f"   Justification: {interview['justification']}\n")
                print("=" * 60)
                
        if final_state.get("final_ranking"):
            ranking = final_state["final_ranking"]
            print("\n" + "=" * 60)
            print("👑 FINAL HIRING COMMITTEE SELECTION 👑")
            print("=" * 60)
            for c in ranking.get("top_candidates", []):
                print(f"Rank #{c['rank']}: {c['filename']}")
                print(f"  + Strengths: {c['strength_analysis']}")
                print(f"  - Weaknesses: {c['weakness_summary']}\n")
            print(f"🎯 SYSTEM RECOMMENDATION:\n{ranking.get('final_recommendation')}")
            print("=" * 60)
            
    except Exception as e:
        print(f"Pipeline failed: {e}")
