import { Bell, Search, UserCircle } from 'lucide-react';

export default function Header() {
    return (
        <header className="header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '300px' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                    <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search candidates or jobs..."
                        className="input"
                        style={{ paddingLeft: '2.5rem', borderRadius: '999px', background: 'var(--bg-main)' }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <Bell size={20} />
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <UserCircle size={32} color="var(--primary)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Admin User</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Workspace</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
