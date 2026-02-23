import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const recruitmentApi = {
    // Phase 1: JD Analyzer
    analyzeJd: async (jdText) => {
        // Placeholder for actual API call
        // return await apiClient.post('/analyze-jd', { text: jdText });
        console.log('API Placeholder: analyzeJd', jdText);
        return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1500));
    },

    // Phase 2: Candidate Sourcing
    sourceCandidates: async (criteria) => {
        // return await apiClient.post('/source-candidates', criteria);
        console.log('API Placeholder: sourceCandidates', criteria);
        return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1000));
    },

    // Phase 3: Resume Matching
    runMatching: async (jdId, candidateId) => {
        // return await apiClient.post('/run-matching', { jdId, candidateId });
        console.log('API Placeholder: runMatching', { jdId, candidateId });
        return new Promise((resolve) => setTimeout(() => resolve({ success: true, matchScore: 95 }), 2000));
    },

    // Phase 4: Outreach
    sendOutreach: async (campaignData) => {
        // return await apiClient.post('/outreach', campaignData);
        console.log('API Placeholder: sendOutreach', campaignData);
        return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1000));
    },

    // Phase 5: Response Handling
    fetchResponses: async () => {
        // return await apiClient.get('/responses');
        console.log('API Placeholder: fetchResponses');
        return new Promise((resolve) => setTimeout(() => resolve({ success: true, data: [] }), 500));
    },

    // Phase 6: Scheduling
    scheduleInterview: async (schedulingData) => {
        // return await apiClient.post('/schedule', schedulingData);
        console.log('API Placeholder: scheduleInterview', schedulingData);
        return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1000));
    },

    // Phase 7: AI Interview
    generateQuestions: async (candidateId) => {
        const response = await apiClient.post('/interview/generate_questions', { candidate_id: candidateId });
        return response.data;
    },

    submitTR1Answer: async (answerData) => {
        const response = await apiClient.post('/interview/evaluate_tr1', answerData);
        return response.data;
    },

    submitTR2Answer: async (answerData) => {
        const response = await apiClient.post('/interview/evaluate_tr2', answerData);
        return response.data;
    },

    // Phase 8: Ranking & Selection
    getFinalRanking: async () => {
        // return await apiClient.get('/ranking');
        console.log('API Placeholder: getFinalRanking');
        return new Promise((resolve) => setTimeout(() => resolve({ success: true, data: [] }), 1000));
    },

    // Full Pipeline Execution (from Phase 9 API)
    runFullPipeline: async (jdText) => {
        const response = await apiClient.post('/run_pipeline', { jd_text: jdText });
        return response.data;
    }
};

export default apiClient;
