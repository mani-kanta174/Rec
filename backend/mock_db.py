# MOCK DATABASE (In-Memory)
mock_db = {
    "interviews": [],
    "job_descriptions": [
        {
            "id": 1,
            "title": "Senior Backend Engineer",
            "must_have_skills": ["Python", "FastAPI", "PostgreSQL", "Docker", "System Architecture"],
            "good_to_have_skills": ["Kubernetes", "Redis", "AWS", "GraphQL"],
            "seniority": "Senior",
            "experience": "5+ years",
            "raw_text": "We are seeking a Senior Backend Engineer to build scalable microservices using FastAPI and Postgres. You will be responsible for designing high-throughput APIs and architecting distributed systems."
        }
    ],
    "candidates": [
        {
            "id": 1,
            "job_id": 1,
            "candidate_name": "Alice Developer",
            "extracted_experience": "6 years of backend development primarily using Python and Django. Recently transitioned to FastAPI for microservices.",
            "extracted_projects": "1. E-Commerce API: Built a high-traffic checkout microservice using FastAPI and Redis for caching, handling 1k req/sec. 2. Data Pipeline: Engineered a Postgres-backed ELT pipeline processing 50GB daily.",
            "extracted_skills": ["Python", "FastAPI", "Django", "Postgres", "Redis", "Docker"]
        }
    ]
}
