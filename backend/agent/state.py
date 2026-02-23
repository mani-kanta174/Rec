from typing import TypedDict, List, Optional
from schema.models import JDData, SourcedCandidate

class RecruitingState(TypedDict):
    """
    Represents the state of our entire AI Recruiting Graph.
    """
    # Phase 1: Input Job Description
    jd_text: str
    extracted_jd: Optional[dict]
    
    # Phase 2: Sourcing
    sourced_candidates: List[dict]
    
    # Phase 3: Evaluation & Matching
    evaluated_candidates: List[dict]
    
    # Phase 4: Outreach
    outreach_logs: List[dict]
    
    # Phase 5: Response Handling
    handled_responses: List[dict]
    
    # Phase 7: AI Interview
    interview_results: List[dict]
    
    # Phase 8: Ranking & Selection
    final_ranking: dict
