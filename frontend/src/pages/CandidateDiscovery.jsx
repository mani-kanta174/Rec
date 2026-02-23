import React, { useState } from 'react';
import { FileText, Search, Play, CheckCircle, Briefcase, MapPin, ExternalLink, AlertCircle, ArrowLeft, Edit2, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { recruitmentApi } from '../services/api';

export default function CandidateDiscovery() {
    const [analyzing, setAnalyzing] = useState(false);
    const [resultsReady, setResultsReady] = useState(false);
    const [jdInput, setJdInput] = useState("We are looking for a Senior Backend Engineer with 5+ years of experience in software engineering. Strong proficiency in Python and FastAPI or Django is required. You should have experience with relational databases like PostgreSQL. Hands-on experience with Docker and Kubernetes is essential.");

    // Live Data States
    const [jdAnalysis, setJdAnalysis] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [outreachLogs, setOutreachLogs] = useState([]);
    const [view, setView] = useState('input'); // 'input' | 'results'
    const [editingSchedule, setEditingSchedule] = useState({});
    const [scheduleValues, setScheduleValues] = useState({});
    const [expandedRows, setExpandedRows] = useState({});

    const toggleRow = (filename) => {
        setExpandedRows(prev => ({
            ...prev,
            [filename]: !prev[filename]
        }));
    };

    const handleEditSchedule = (filename, currentTime) => {
        setEditingSchedule(prev => ({ ...prev, [filename]: true }));
        setScheduleValues(prev => ({ ...prev, [filename]: currentTime }));
    };

    const handleSaveSchedule = (filename) => {
        setOutreachLogs(prev => prev.map(log =>
            log.filename === filename
                ? { ...log, meeting_time: scheduleValues[filename] }
                : log
        ));
        setEditingSchedule(prev => ({ ...prev, [filename]: false }));
    };

    const handleRunDiscovery = async () => {
        setAnalyzing(true);
        setResultsReady(false);
        try {
            const response = await recruitmentApi.runFullPipeline(jdInput);
            setJdAnalysis(response.extracted_jd);
            setCandidates(response.evaluated_candidates || []);
            setOutreachLogs(response.outreach_logs || []);

            // Bridge data for the AI Interview tab
            if (response.interview_results) {
                localStorage.setItem('interview_data', JSON.stringify(response.interview_results));
            }

            setResultsReady(true);
            setView('results');
        } catch (error) {
            console.error("Pipeline failed:", error);
            alert("Failed to run pipeline. Check console for details.");
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">🔍 Candidate Discovery</h1>
                <p className="page-subtitle">Paste a Job Description and instantly find mathematically matched candidates.</p>
            </div>

            {view === 'input' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                    <div className="card">
                        <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FileText size={20} /> Input Job Description
                        </h2>
                        <textarea
                            className="textarea"
                            placeholder="Paste your job description here..."
                            rows={8}
                            value={jdInput}
                            onChange={(e) => setJdInput(e.target.value)}
                        />

                        <div style={{ marginTop: '1.5rem' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-muted)' }}>Sourcing Channels</label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                                    <input type="checkbox" defaultChecked /> Official Company Portal (Internal DB)
                                </label>
                            </div>
                        </div>
                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button className="btn-primary" onClick={handleRunDiscovery} disabled={analyzing} style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>
                                <Play size={18} /> {analyzing ? 'Scanning Intelligence Graph...' : 'Run Full AI Pipeline (Analyze, Match & Outreach)'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', animation: 'fadeIn 0.5s ease' }}>
                    <div>
                        <button onClick={() => setView('input')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem', background: 'white', cursor: 'pointer', fontWeight: 500, color: 'var(--text-main)', fontSize: '0.875rem' }}>
                            <ArrowLeft size={16} /> Back to JD Input
                        </button>
                    </div>
                    <div className="card">
                        <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                            <CheckCircle size={20} /> JD AI Analysis
                        </h2>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <span className="badge badge-primary">{jdAnalysis.seniority || 'Any Level'}</span>
                            {jdAnalysis.experience && <span className="badge badge-neutral">{jdAnalysis.experience}</span>}
                            {jdAnalysis.must_have && jdAnalysis.must_have.map(skill => (
                                <span key={skill} className="badge badge-success">{skill}</span>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ overflowX: 'auto' }}>
                        <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Search size={20} /> Candidate Match & Outreach Results
                        </h3>

                        {candidates.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                No candidates matched the minimum required skills in the internal database.
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        <th style={{ padding: '0.75rem' }}>Candidate</th>
                                        <th style={{ padding: '0.75rem' }}>Match Score</th>
                                        <th style={{ padding: '0.75rem' }}>Email Status</th>
                                        <th style={{ padding: '0.75rem' }}>TR1 Interview Schedule</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'center' }}>TR1 Status</th>
                                        <th style={{ padding: '0.75rem' }}>TR2 Interview Schedule</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'center' }}>TR2 Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {candidates.map((c, index) => {
                                        const outreach = outreachLogs.find(log => log.filename === c.filename);
                                        const isHire = c.recommendation.toUpperCase() === 'HIRE' || c.recommendation.toUpperCase() === 'HOLD';

                                        return (
                                            <React.Fragment key={index}>
                                                <tr style={{ borderBottom: expandedRows[c.filename] ? 'none' : '1px solid var(--border-light)', fontSize: '0.9rem' }}>
                                                    <td style={{ padding: '1rem 0.75rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                                            <button
                                                                onClick={() => toggleRow(c.filename)}
                                                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', marginTop: '0.1rem', color: 'var(--text-muted)' }}
                                                                title="View Details"
                                                            >
                                                                {expandedRows[c.filename] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                            </button>
                                                            <div>
                                                                <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1rem' }}>{c.candidate_name || 'Unknown Candidate'}</div>
                                                                <div style={{ fontSize: '0.8rem', color: '#0078D4', marginTop: '0.1rem' }}>{c.candidate_email || 'No email extracted'}</div>
                                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                                    File: {c.filename}
                                                                </div>
                                                                <div style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: '0.25rem' }}>
                                                                    {c.skill_gap && c.skill_gap.length > 0 ? `Missing: ${c.skill_gap.join(', ')}` : ''}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem', fontWeight: 600, color: c.match_score > 80 ? 'var(--success)' : c.match_score > 50 ? 'var(--warning)' : 'var(--danger)' }}>
                                                        {c.match_score}%
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem' }}>
                                                        <span className="badge badge-neutral">
                                                            {outreach ? (isHire ? 'Invite Sent' : 'Rejection Sent') : 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem' }}>
                                                        {isHire && outreach && outreach.meeting_link ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                                {editingSchedule[c.filename] ? (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                        <input
                                                                            type="text"
                                                                            value={scheduleValues[c.filename] || ''}
                                                                            onChange={(e) => setScheduleValues(prev => ({ ...prev, [c.filename]: e.target.value }))}
                                                                            style={{ fontSize: '0.85rem', padding: '0.2rem 0.5rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem', width: '100%' }}
                                                                        />
                                                                        <button onClick={() => handleSaveSchedule(c.filename)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--success)' }} title="Save">
                                                                            <Save size={16} />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{outreach.meeting_time}</span>
                                                                        <button onClick={() => handleEditSchedule(c.filename, outreach.meeting_time)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="Edit time">
                                                                            <Edit2 size={14} />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                                <a href={outreach.meeting_link} target="_blank" rel="noreferrer" style={{ color: '#0078D4', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 500 }}>
                                                                    <ExternalLink size={14} /> Join Teams Meeting
                                                                </a>
                                                            </div>
                                                        ) : isHire ? (
                                                            <span style={{ color: 'var(--text-muted)' }}>Scheduling...</span>
                                                        ) : (
                                                            <span style={{ color: 'var(--text-muted)' }}>--</span>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                                                        {isHire ? (
                                                            <>
                                                                <span className="badge badge-primary">Scheduled</span>
                                                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                                                                    <a href="/interview" target="_blank" rel="noreferrer" style={{ color: '#0078D4', textDecoration: 'none' }}>Test Portal →</a>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <span style={{ color: 'var(--text-muted)' }}>--</span>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                                                        <span style={{ color: 'var(--text-muted)' }}>--</span>
                                                    </td>
                                                    <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                                                        {isHire ? (
                                                            <span className="badge badge-neutral">Locked</span>
                                                        ) : (
                                                            <span style={{ color: 'var(--text-muted)' }}>--</span>
                                                        )}
                                                    </td>
                                                </tr>
                                                {expandedRows[c.filename] && (
                                                    <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-main)' }}>
                                                        <td colSpan="7" style={{ padding: '1rem 2rem' }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                                {c.extracted_experience && (
                                                                    <div>
                                                                        <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>💼 Experience</strong>
                                                                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{c.extracted_experience}</p>
                                                                    </div>
                                                                )}
                                                                {c.extracted_projects && (
                                                                    <div>
                                                                        <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>🚀 Key Projects</strong>
                                                                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{c.extracted_projects}</p>
                                                                    </div>
                                                                )}
                                                                {c.extracted_skills && c.extracted_skills.length > 0 && (
                                                                    <div>
                                                                        <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>🛠️ Skills</strong>
                                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.5rem' }}>
                                                                            {c.extracted_skills.map(skill => (
                                                                                <span key={skill} style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'white', borderRadius: '0.25rem', border: '1px solid var(--border-light)', color: 'var(--text-subtle)' }}>{skill}</span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
