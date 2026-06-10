'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/subs', label: 'Subcontractors', icon: '👷' },
  { href: '/docs', label: 'Documents', icon: '📋' },
  { href: '/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/reports', label: 'Reports', icon: '🖨️' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 bg-slate-900 text-white flex flex-col min-h-screen shrink-0 print:hidden">
      <div className="px-5 py-5 border-b border-slate-700">
        <h1 className="text-xl font-bold tracking-tight">SubSync</h1>
        <p className="text-xs text-slate-400 mt-0.5">Compliance Tracker</p>
      </div>
      <nav className="flex-1 py-3">
        {NAV.map(item => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                active
                  ? 'bg-slate-700 text-white font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 border-t border-slate-700 text-xs text-slate-500">
        SubSync v1.0
      </div>
    </aside>
  );
}