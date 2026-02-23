import os
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from core.config import get_openai_api_key
from schema.models import JDData
from agent.state import RecruitingState

def extract_jd_node(state: RecruitingState) -> dict:
    """
    Analyzes the raw job description and extracts structured data.
    """
    print("--- NODE: EXTRACTING JD ---")
    
    # Ensure API Key is available
    get_openai_api_key()

    llm = ChatOpenAI(model="gpt-4o", temperature=0.1)
    structured_llm = llm.with_structured_output(JDData)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are an expert Technical Recruiter and Data Analyst. Your task is to analyze the provided Job Description and extract key information."),
        ("user", "Job Description:\n{jd_text}")
    ])
    
    chain = prompt | structured_llm
    result = chain.invoke({"jd_text": state["jd_text"]})
    
    # Return extracted data to update the state
    return {"extracted_jd": result.model_dump()}
