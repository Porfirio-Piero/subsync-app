'use client';

import { AppProvider } from '@/context/AppContext';
import Sidebar from '@/components/Sidebar';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto bg-slate-50 p-6 print:p-0">
          {children}
        </main>
      </div>
    </AppProvider>
  );
}