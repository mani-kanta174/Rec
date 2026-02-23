import { Trophy, Star, ChevronRight, CheckCircle, AlertTriangle } from 'lucide-react';

export default function RankingSelection() {
    const ranking = [
        { rank: 1, name: 'John Doe', score: 92, strengths: 'Expert in Python, Deep Kubernetes knowledge', weaknesses: 'No AWS experience', decision: 'Pass' },
        { rank: 2, name: 'Alice Johnson', score: 85, strengths: 'Great distributed systems design, Strong DB tuning', weaknesses: 'Communication was slightly rushed', decision: 'Pass' },
        { rank: 3, name: 'Michael Brown', score: 78, strengths: 'Solid backend fundamentals', weaknesses: 'Weak on microservices security', decision: 'Hold' },
        { rank: 4, name: 'Sarah Lee', score: 65, strengths: 'Good theoretical knowledge', weaknesses: 'Lacks hands-on containerization experience', decision: 'Hold' },
        { rank: 5, name: 'Jane Smith', score: 45, strengths: 'Frontend expertise', weaknesses: 'Zero backend experience', decision: 'Reject' },
    ];

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">8️⃣ Ranking & Selection Agent</h1>
                <p className="page-subtitle">Final aggregated review of all candidates by the Hiring Committee AI.</p>
            </div>

            <div className="grid-2" style={{ marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Trophy size={20} color="var(--warning)" /> Top 5 Leaderboard
                    </h2>

                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ color: 'var(--text-muted)' }}>
                                <th style={{ paddingBottom: '1rem', width: '50px' }}>Rank</th>
                                <th style={{ paddingBottom: '1rem' }}>Candidate</th>
                                <th style={{ paddingBottom: '1rem' }}>Aggregate Score</th>
                                <th style={{ paddingBottom: '1rem' }}>Verdict</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ranking.map(c => (
                                <tr key={c.rank} style={{ borderTop: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 0' }}>
                                        {c.rank === 1 ? <Star size={18} color="var(--warning)" fill="var(--warning)" /> : `#${c.rank}`}
                                    </td>
                                    <td style={{ padding: '1rem 0', fontWeight: c.rank === 1 ? 700 : 500 }}>{c.name}</td>
                                    <td style={{ padding: '1rem 0' }}>{c.score}/100</td>
                                    <td style={{ padding: '1rem 0' }}>
                                        <span className={`badge badge-${c.decision.toLowerCase() === 'pass' ? 'success' : c.decision.toLowerCase() === 'hold' ? 'warning' : 'danger'}`}>
                                            {c.decision}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Hiring Manager Report: <span style={{ color: 'var(--primary)' }}>John Doe</span></h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <CheckCircle size={20} color="var(--success)" style={{ marginTop: '2px' }} />
                            <div>
                                <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem' }}>Core Strengths</h3>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                    Demonstrated exceptional depth in container orchestration and scalable API design. Perfect score on the technical architecture segment.
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <AlertTriangle size={20} color="var(--danger)" style={{ marginTop: '2px' }} />
                            <div>
                                <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem' }}>Risk Areas</h3>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                    Did not have prior experience migrating legacy on-prem DBs to AWS, which might require additional ramp-up time.
                                </p>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', background: 'var(--bg-main)', padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--primary)' }}>Final System Recommendation</h3>
                            <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.6 }}>
                                Based on the aggregated interview reports and the initial matching score of 95%, John Doe heavily exceeds the requirements for the Senior Backend Engineer position. <strong>I recommend generating an offer letter immediately.</strong>
                            </p>
                            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                                <button className="btn-primary">Generate Offer <ChevronRight size={16} /></button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
