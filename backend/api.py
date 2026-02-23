from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os
import json

from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from schema.models import InterviewEvaluationTR1, InterviewEvaluationTR2
from agent.graph import build_recruiting_graph

app = FastAPI(title="AI Recruiting System API", description="LangGraph Pipeline API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RunPipelineRequest(BaseModel):
    jd_text: str

class EvaluateTR1Request(BaseModel):
    candidate_id: int
    candidate_name: str
    extracted_experience: str
    extracted_skills: str
    extracted_projects: str
    must_have_skills: str
    good_to_have_skills: str
    transcript: str

class EvaluateTR2Request(BaseModel):
    candidate_id: int
    transcript: str

class GenerateQuestionsRequest(BaseModel):
    candidate_id: int

from mock_db import mock_db
from mock_db import mock_db
from agent.nodes.interview.voice_interviewer import transcribe_audio, generate_response_stream

@app.websocket("/api/ws/interview/{candidate_id}")
async def websocket_interview_endpoint(websocket: WebSocket, candidate_id: str):
    await websocket.accept()
    print(f"WS Connected for candidate: {candidate_id}")
    try:
        while True:
            # We receive either text (commands) or bytes (audio from mic)
            message_type = await websocket.receive()
            transcript = ""
            
            if "bytes" in message_type:
                audio_bytes = message_type["bytes"]
                # Convert speech to text
                transcript = await transcribe_audio(audio_bytes)
                print(f"Transcribed: {transcript}")
            elif "text" in message_type:
                text_data = message_type["text"]
                # Could be a JSON command like {"action": "start"} or {"action": "silence"}
                try:
                    data = json.loads(text_data)
                    action = data.get("action")
                    if action == "start":
                        transcript = "start"
                    elif action == "silence":
                        transcript = "silence"
                    else:
                        continue
                except json.JSONDecodeError:
                    transcript = text_data
            
            # Stream LLM Response
            async for event in generate_response_stream(candidate_id, transcript):
                await websocket.send_json(event)
                
    except WebSocketDisconnect:
        print(f"WS Disconnected for candidate: {candidate_id}")
    except Exception as e:
        print(f"WS Error: {e}")
        try:
            await websocket.send_json({"type": "error", "content": str(e)})
        except:
            pass


@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.post("/api/run_pipeline")
def run_pipeline(request: RunPipelineRequest):
    try:
        pipeline = build_recruiting_graph()
        initial_state = {
            "jd_text": request.jd_text,
            "extracted_jd": None,
            "sourced_candidates": [],
            "evaluated_candidates": [],
            "outreach_logs": [],
            "interview_results": [],
            "final_ranking": {}
        }
        
        final_state = pipeline.invoke(initial_state)
        
        return {
            "status": "success",
            "extracted_jd": final_state.get("extracted_jd"),
            "evaluated_candidates": final_state.get("evaluated_candidates", []),
            "outreach_logs": final_state.get("outreach_logs", []),
            "interview_results": final_state.get("interview_results", []),
            "final_ranking": final_state.get("final_ranking", {})
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/interview/evaluate_tr1")
def evaluate_tr1(request: EvaluateTR1Request):
    try:
        llm = ChatOpenAI(model="gpt-4o", temperature=0.3)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a strict Enterprise AI Technical Interview Evaluator.
You are evaluating the transcript of a Technical Interview.

Candidate Information:
- Name: {candidate_name}
- Expected Skills: {must_have_skills}

You will receive a multi-turn interview transcript containing 5 rigorous technical questions and 5 dictated answers from the candidate.

Follow strict scoring distribution:
JD-based Technical Questions (3 questions) = 60 marks total
Project-based Technical Questions (2 questions) = 40 marks total

Evaluate the transcript strictly based on technical accuracy, depth of knowledge, and problem-solving ability.
Return STRICT JSON (Total >= 80 -> "Pass", else "Reject"):"""),
            ("user", "Here is the full interview transcript. Evaluate it strictly.\n\nTranscript:\n{transcript}")
        ])
        
        chain = prompt | llm.with_structured_output(InterviewEvaluationTR1)
        
        evaluation = chain.invoke({
            "candidate_name": request.candidate_name,
            "extracted_experience": request.extracted_experience,
            "extracted_skills": request.extracted_skills,
            "extracted_projects": request.extracted_projects,
            "must_have_skills": request.must_have_skills,
            "good_to_have_skills": request.good_to_have_skills,
            "transcript": request.transcript
        })
        
        # Promotion Logic TR1 -> TR2
        if evaluation.total_score >= 80:
            tr2_record = {
                "candidate_id": request.candidate_id,
                "interview_type": "Technical Round 2",
                "round_number": 2,
                "status": "Scheduled"
            }
            mock_db["interviews"].append(tr2_record)
            promotion_status = "Promoted to TR2"
        else:
            promotion_status = "Rejected"
            
        return {
            "status": "success",
            "evaluation": evaluation.dict(),
            "promotion_status": promotion_status,
            "mock_db_state": mock_db
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/interview/evaluate_tr2")
def evaluate_tr2(request: EvaluateTR2Request):
    try:
        llm = ChatOpenAI(model="gpt-4o", temperature=0.3)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are conducting Technical Round 2.

This round evaluates:
- System design
- Architecture
- Scaling
- Production debugging
- Decision making

No bio questions. Ask 8 advanced questions. 
Score out of 100."""),
            ("user", "Here is the full TR2 interview transcript. Evaluate it strictly.\n\nTranscript:\n{transcript}")
        ])
        
        chain = prompt | llm.with_structured_output(InterviewEvaluationTR2)
        evaluation = chain.invoke({"transcript": request.transcript})
        
        # Update Mock DB
        for interview in mock_db["interviews"]:
            if interview["candidate_id"] == request.candidate_id and interview["interview_type"] == "Technical Round 2":
                interview["status"] = "Completed"
                interview["total_score"] = evaluation.total_score
                interview["decision"] = evaluation.decision
                
        return {
            "status": "success",
            "evaluation": evaluation.dict(),
            "mock_db_state": mock_db
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
