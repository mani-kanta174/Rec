import { NavLink } from 'react-router-dom';
import {
    FileText,
    Users,
    GitMerge,
    MonitorPlay,
    Trophy,
    BrainCircuit,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

const navItems = [
    { path: '/discovery', label: 'Candidate Discovery', icon: FileText },
    { path: '/ranking', label: 'Ranking & Selection', icon: Trophy },
];

export default function Sidebar({ isCollapsed, toggleSidebar }) {
    return (
        <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <BrainCircuit size={28} />
                    <span>AI Recruiter</span>
                </div>
                <button
                    onClick={toggleSidebar}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
                >
                    {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
