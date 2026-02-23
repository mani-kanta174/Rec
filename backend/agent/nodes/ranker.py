import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from agent.state import RecruitingState
from schema.models import FinalSelection

def rank_candidates_node(state: RecruitingState) -> dict:
    """
    Simulates the Hiring Manager / Committee Review.
    Aggregates all interview results, matches them against the JD, 
    and produces a Top 5 ranking with strengths, weaknesses, and a final recommendation.
    """
    print("--- NODE: RANKING & SELECTION (FINAL PIPELINE STEP) ---")
    
    interview_results = state.get("interview_results", [])
    jd_text = state.get("jd_text", "")
    
    if not interview_results:
        print("No interview results to rank.")
        return {"final_ranking": {}}

    # Setup LLM
    llm = ChatOpenAI(model="gpt-4o", temperature=0.2)
    structured_llm = llm.with_structured_output(FinalSelection)
    
    prompt = ChatPromptTemplate.from_messages([
        (
            "system", 
            "You are the Head of Engineering and Lead Recruiter making the final hiring decision. "
            "Review the aggregated interview results for all candidates and compare them against the Job Description. "
            "Output the Top candidates ranked from best to worst. Provide a strength analysis, weakness summary, "
            "and a final recommendation on exactly who to hire and why."
        ),
        (
            "user", 
            "Job Description:\n{jd_text}\n\n"
            "Aggregated Interview Reports:\n{reports}\n\n"
            "Produce the final ranking and selection."
        )
    ])
    
    # Format reports for the LLM context
    reports_text = ""
    for idx, res in enumerate(interview_results, 1):
        reports_text += f"Candidate {idx}: {res.get('filename', 'Unknown')}\n"
        
        # In Live Interview mode, these metrics won't be filled until the user manually submits an answer
        # So we safely default them.
        decision = res.get('decision') or "Pending Live Interview"
        score = res.get('final_score') or "N/A"
        feedback = res.get('evaluator_feedback') or "Waiting for candidate to submit live voice answer."
        
        reports_text += f"Initial AI Decision: {decision} (Score: {score})\n"
        reports_text += f"Interview Feedback: {feedback}\n"
        reports_text += "-" * 20 + "\n"

    print("   -> Aggregating all interview metrics...")
    
    chain = prompt | structured_llm
    
    result = chain.invoke({
        "jd_text": jd_text,
        "reports": reports_text
    })
    
    ranking_data = result.model_dump()
    print("   ✓ Final Selection logic complete.")
    
    return {"final_ranking": ranking_data}
