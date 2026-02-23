import { Send, Eye, MessageCircle, Mail } from 'lucide-react';

export default function Outreach() {
    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">4️⃣ Outreach Agent</h1>
                <p className="page-subtitle">Automatically draft and send personalized messages to matched candidates.</p>
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Compose Campaign</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select Candidates (Hire Only)</label>
                            <select className="select" style={{ marginTop: '0.25rem' }} multiple size={3} defaultValue={["John Doe"]}>
                                <option value="John Doe">John Doe (95% Match)</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Outreach Channel</label>
                            <select className="select" style={{ marginTop: '0.25rem' }} defaultValue="Email">
                                <option value="Email">Email</option>
                                <option value="LinkedIn">LinkedIn InMail</option>
                                <option value="SMS">SMS Message</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>AI Drafted Template</label>
                            <textarea
                                className="textarea"
                                style={{ marginTop: '0.25rem', height: '200px', fontSize: '0.875rem' }}
                                defaultValue={`Hi John,\n\nI hope this message finds you well. I am reaching out to you because your impressive background in software engineering caught our attention, particularly your extensive experience with Python, FastAPI, and Django.\n\nWe would love to discuss this exciting opportunity with you. Could we schedule a time for a call at your earliest convenience?\n\nBest regards,\nAdmin User`}
                            />
                        </div>

                        <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
                            <button className="btn-primary">
                                <Send size={16} /> Send via Integration API
                            </button>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Campaign Status Tracking</h2>

                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                                <th style={{ padding: '0.75rem 0' }}>Candidate</th>
                                <th style={{ padding: '0.75rem 0' }}>Channel</th>
                                <th style={{ padding: '0.75rem 0' }}>Status</th>
                                <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                                <td style={{ padding: '1rem 0', fontWeight: 500 }}>John Doe</td>
                                <td style={{ padding: '1rem 0' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} /> Email</span></td>
                                <td style={{ padding: '1rem 0' }}><span className="badge badge-success">Replied</span></td>
                                <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>View Thread</button>
                                </td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                                <td style={{ padding: '1rem 0', fontWeight: 500 }}>Alice Johnson</td>
                                <td style={{ padding: '1rem 0' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MessageCircle size={14} /> LinkedIn</span></td>
                                <td style={{ padding: '1rem 0' }}><span className="badge badge-primary">Opened</span></td>
                                <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} disabled>Pending...</button>
                                </td>
                            </tr>
                            <tr>
                                <td style={{ padding: '1rem 0', fontWeight: 500 }}>Bob Smith</td>
                                <td style={{ padding: '1rem 0' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} /> Email</span></td>
                                <td style={{ padding: '1rem 0' }}><span className="badge badge-neutral">Sent</span></td>
                                <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} disabled>Pending...</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
