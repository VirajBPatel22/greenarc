import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-[#F4F7F9] font-sans overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />

      {/* Main content — margin mirrors sidebar width exactly */}
      <div
        className="flex-1 flex flex-col h-screen overflow-hidden"
        style={{
          marginLeft: collapsed ? '68px' : '256px',
          transition: 'margin-left 280ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Topbar />
        <main className="flex-1 overflow-y-auto px-8 pb-8 scrollbar-none">
          {children}
        </main>
      </div>
    </div>
  );
}
