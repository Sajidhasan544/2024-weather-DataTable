import { h } from 'preact';

export function Header() {
    return (
        <header className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
                <img src="/sajid.png" alt="profile" className="w-11 h-11 rounded" />
                <div>
                    <h1 className="text-2xl font-semibold">Dhaka Weather — 2024</h1>
                    <div className="text-sm muted">Daily archive viewer · Developed by MD. Sajid Hasan</div>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-sm muted">Data source: Open‑Meteo archive API</div>
            </div>
        </header>
    );
}
