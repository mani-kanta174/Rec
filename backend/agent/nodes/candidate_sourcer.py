import os
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader
from schema.models import SourcedCandidate
from agent.state import RecruitingState

def source_candidates_node(state: RecruitingState) -> dict:
    """
    Sources candidates by reading PDF resumes from the backend/resumes folder.
    """
    print("--- NODE: SOURCING CANDIDATES ---")
    
    # Dynamically locate the resumes folder
    base_dir = Path(__file__).parent.parent.parent
    resumes_dir = base_dir / "resumes"
    candidates = []
    
    if not resumes_dir.exists():
        print(f"Directory {resumes_dir} does not exist. Creating it now...")
        resumes_dir.mkdir(parents=True, exist_ok=True)
        print("Please add some PDF resumes to this folder.")
        return {"sourced_candidates": candidates}

    # Extract required skills from JD configuration to use as mock query if needed
    jd_data = state.get("extracted_jd", {})
    required_skills = jd_data.get("skills", [])

    print(f"Searching directory for candidates matching skills related to: {required_skills[:3]}...")

    for pdf_path in resumes_dir.glob("*.pdf"):
        full_text = ""
        try:
            # Attempt to read as standard PDF
            loader = PyPDFLoader(str(pdf_path))
            pages = loader.load_and_split()
            full_text = "\n".join([page.page_content for page in pages])
        except Exception as e:
            # Fallback: if the user created a text file named .pdf, read it as text string
            try:
                with open(pdf_path, "r", encoding="utf-8") as f:
                    full_text = f.read()
            except Exception as e2:
                print(f"Error reading {pdf_path.name}: {e2}")
                continue
                
        if full_text:
            text_lower = full_text.lower()
            
            # PRELIMINARY FILTERING: Check if at least 50% of JD must_have skills exist in the text.
            if required_skills:
                matching_skills = sum(1 for skill in required_skills if skill.lower() in text_lower)
                match_ratio = matching_skills / len(required_skills)
                
                if match_ratio < 0.5:
                    print(f"   ✕ Dropping candidate {pdf_path.name}: Failed preliminary DB filter (Contains only {matching_skills}/{len(required_skills)} required skills).")
                    continue
            
            candidate = SourcedCandidate(
                filename=pdf_path.name,
                source="backend/resumes",
                resume_text=full_text
            )
            # Store as dict to be JSON serializable in state
            candidates.append(candidate.model_dump())
            print(f"   ✓ Successfully mapped candidate from DB: {pdf_path.name}")
            
    # Return the sourced candidates to update the state
    return {"sourced_candidates": candidates}
