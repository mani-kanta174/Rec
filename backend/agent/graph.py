from langgraph.graph import StateGraph, START, END
from agent.state import RecruitingState
from agent.nodes.jd_extractor import extract_jd_node
from agent.nodes.candidate_sourcer import source_candidates_node
from agent.nodes.matcher import match_candidates_node
from agent.nodes.outreach import outreach_candidates_node
from agent.nodes.interview.interview import ai_interview_node
from agent.nodes.ranker import rank_candidates_node

def build_recruiting_graph():
    """
    Builds and compiles the StateGraph for the recruiting pipeline.
    """
    # Initialize Graph
    workflow = StateGraph(RecruitingState)
    
    # Add Nodes
    workflow.add_node("extract_jd", extract_jd_node)
    workflow.add_node("source_candidates", source_candidates_node)
    workflow.add_node("match_candidates", match_candidates_node)
    workflow.add_node("outreach_candidates", outreach_candidates_node)
    workflow.add_node("ai_interview", ai_interview_node)
    workflow.add_node("rank_candidates", rank_candidates_node)
    
    # Define Edges (Sequential Order)
    workflow.add_edge(START, "extract_jd")
    workflow.add_edge("extract_jd", "source_candidates")
    workflow.add_edge("source_candidates", "match_candidates")
    workflow.add_edge("match_candidates", "outreach_candidates")
    workflow.add_edge("outreach_candidates", "ai_interview")
    workflow.add_edge("ai_interview", "rank_candidates")
    workflow.add_edge("rank_candidates", END)
    
    # Compile
    return workflow.compile()
