from pydantic import BaseModel, Field
from typing import List

class JDData(BaseModel):
    skills: List[str] = Field(description="Array of all technical and soft skills mentioned.")
    experience: str = Field(description="String describing the required experience (e.g., '3-5 years').")
    location: str = Field(description="String describing the job location (e.g., 'Remote', 'New York, NY', or 'Not specified').")
    keywords: List[str] = Field(description="Array of important domain-specific keywords.")
    seniority: str = Field(description="String describing the seniority level (e.g., 'Junior', 'Mid-level', 'Senior', 'Lead').")
    must_have: List[str] = Field(description="Array of mandatory skills and qualifications.")
    good_to_have: List[str] = Field(description="Array of preferred or nice-to-have skills.")

class SourcedCandidate(BaseModel):
    filename: str = Field(description="The name of the resume file.")
    source: str = Field(description="Where this candidate was found (e.g., 'Local Folder', 'LinkedIn Mock').")
    resume_text: str = Field(description="The extracted raw text from the resume.")

class EvaluatedCandidate(BaseModel):
    filename: str = Field(description="The name of the resume file.")
    candidate_name: str = Field(description="The extracted actual name of the candidate.")
    candidate_email: str = Field(description="The extracted email address of the candidate.")
    match_score: int = Field(description="Overall match score from 0 to 100.")
    similarity_score: float = Field(description="Semantic similarity score based on embeddings (0.0 to 1.0).")
    skill_gap: List[str] = Field(description="List of required skills that the candidate is missing.")
    recommendation: str = Field(description="Final recommendation: Hire, Reject, or Hold.")
    justification: str = Field(description="Reasoning for the score, gap analysis, and recommendation.")
    extracted_skills: List[str] = Field(description="List of all skills found in the candidate's resume.", default_factory=list)
    extracted_experience: str = Field(description="Brief summary of the candidate's work experience (e.g. '5 years in Backend').", default="")
    extracted_projects: str = Field(description="Brief summary of the candidate's key projects.", default="")

class OutreachLog(BaseModel):
    filename: str = Field(description="The name of the resume file being contacted.")
    channel: str = Field(description="Outreach channel selected (e.g., 'Email', 'LinkedIn').")
    subject: str = Field(description="Subject line of the message (if Email).")
    message_body: str = Field(description="The personalized message drafted by the AI.")
    status: str = Field(description="Current tracking status (e.g., 'Sent', 'Opened', 'Replied').")
    meeting_link: str = Field(default="", description="The generated Microsoft Teams meeting link (only for shortlisted).")
    meeting_time: str = Field(default="", description="The scheduled date and time for the interview (e.g., 'Tomorrow at 10:00 AM PST').")

class InterviewTranscript(BaseModel):
    question: str = Field(description="The question asked by the Interviewer Agent.")
    answer: str = Field(description="The simulated or transcribed answer from the candidate.")

class InterviewEvaluationTR1(BaseModel):
    bio_score: int = Field(description="Score from 0-5 on the bio questions.")
    jd_score: int = Field(description="Score from 0-85 on the JD-based technical questions.")
    project_score: int = Field(description="Score from 0-10 on the candidate's projects.")
    total_score: int = Field(description="Total aggregated score (0-100). Must equal bio_score + jd_score + project_score.")
    communication_score: int = Field(description="Score from 0-100 on communication clarity.")
    technical_strength: str = Field(description="Candidate's core technical strength.")
    technical_weakness: str = Field(description="Candidate's core technical weakness.")
    feedback: str = Field(description="Detailed feedback on the candidate's answers.")
    decision: str = Field(description="Must be exactly 'Pass' or 'Reject'.")

class InterviewEvaluationTR2(BaseModel):
    total_score: int = Field(description="Score from 0-100 for the entire TR2 round.")
    architecture_score: int = Field(description="Score from 0-100 for system design.")
    problem_solving_score: int = Field(description="Score from 0-100 for algorithmic thinking and debugging.")
    communication_score: int = Field(description="Score from 0-100 for communication clarity.")
    feedback: str = Field(description="Detailed feedback on the candidate's answers.")
    decision: str = Field(description="Must be exactly 'Selected', 'Reject', or 'Hold'.")

class RankedCandidate(BaseModel):
    filename: str = Field(description="Candidate's resume file.")
    strength_analysis: str = Field(description="Summary of the candidate's core strengths.")
    weakness_summary: str = Field(description="Summary of the candidate's core weaknesses or risks.")
    rank: int = Field(description="The integer rank of this candidate (1 being the best).")

class FinalSelection(BaseModel):
    top_candidates: List[RankedCandidate] = Field(description="A list of up to 5 top candidates, ranked in order.")
    final_recommendation: str = Field(description="The ultimate recommendation for the hiring manager on who to hire and why.")
