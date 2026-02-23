import numpy as np
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from agent.state import RecruitingState
from schema.models import EvaluatedCandidate

def cosine_similarity(v1, v2):
    """Calculate the cosine similarity between two vectors."""
    dot_product = np.dot(v1, v2)
    norm_v1 = np.linalg.norm(v1)
    norm_v2 = np.linalg.norm(v2)
    if norm_v1 == 0 or norm_v2 == 0:
        return 0.0
    return dot_product / (norm_v1 * norm_v2)

def match_candidates_node(state: RecruitingState) -> dict:
    """
    Evaluates sourced candidates by generating embeddings for semantic similarity,
    and then using the LLM to perform deep skill gap analysis and scoring.
    """
    print("--- NODE: MATCHING CANDIDATES ---")
    
    jd_text = state.get("jd_text", "")
    candidates = state.get("sourced_candidates", [])
    
    if not candidates:
        print("No candidates available to match.")
        return {"evaluated_candidates": []}

    # 1. Generate Embeddings using OpenAI
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    jd_embedding = embeddings.embed_query(jd_text)
    
    # 2. Setup LLM for Gap Analysis & Logic Scoring
    llm = ChatOpenAI(model="gpt-4o", temperature=0.1)
    structured_llm = llm.with_structured_output(EvaluatedCandidate)
    
    prompt = ChatPromptTemplate.from_messages([
        (
            "system", 
            "You are an expert AI Technical Recruiter. Your task is to evaluate a candidate's resume "
            "against a given Job Description.\n"
            "You are provided with a Semantic Similarity Score (0.0 to 1.0) calculated via vector embeddings. "
            "Use this score as a baseline, but focus entirely on identifying EXACT 'skill gaps' (what is missing), "
            "calculating a final comprehensive Match Score (0-100), and issuing a strict recommendation: 'Hire', 'Hold', or 'Reject'. "
            "Also extract details about their experience, skills, and projects."
        ),
        (
            "user", 
            "Job Description:\n{jd_text}\n\n"
            "Candidate Resume:\n{resume_text}\n\n"
            "Vector Similarity Score: {sim_score}\n\n"
            "Please perform the skill gap detection and provide the final match analysis."
        )
    ])
    
    chain = prompt | structured_llm
    evaluated_candidates = []
    
    for candidate in candidates:
        resume_text = candidate.get("resume_text", "")
        filename = candidate.get("filename", "Unknown")
        
        print(f"Evaluating {filename}...")
        
        # Calculate Semantic Similarity via vector comparison
        resume_embedding = embeddings.embed_query(resume_text)
        sim_score = cosine_similarity(jd_embedding, resume_embedding)
        
        # Run deep evaluation with the LLM
        result = chain.invoke({
            "jd_text": jd_text,
            "resume_text": resume_text,
            "sim_score": round(sim_score, 4)
        })
        
        # Ensure data integrity by manually forcing the correct filename and embedding similarity score
        eval_dict = result.model_dump()
        eval_dict["filename"] = filename
        eval_dict["similarity_score"] = float(round(sim_score, 4))
        
        evaluated_candidates.append(eval_dict)
        print(f"   ✓ Vector Similarity: {eval_dict['similarity_score']}")
        print(f"   ✓ Final Match Score: {eval_dict['match_score']}/100")
        print(f"   ✓ Recommendation: {eval_dict['recommendation']}\n")
        
    # Sort candidates by the LLM's match score in descending order
    evaluated_candidates = sorted(evaluated_candidates, key=lambda x: x["match_score"], reverse=True)
        
    return {"evaluated_candidates": evaluated_candidates}
