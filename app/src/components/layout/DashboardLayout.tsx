import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const SIDEBAR_OPEN_W = 256;
const SIDEBAR_CLOSED_W = 68;

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [hovered, setHovered] = useState(false);

  // "isOpen" = sidebar is visually wide (either pinned open, or temporarily hovered open)
  const isOpen = !collapsed || hovered;
  const sidebarW = isOpen ? SIDEBAR_OPEN_W : SIDEBAR_CLOSED_W;

  return (
    <div className="flex h-screen bg-[#F4F7F9] font-sans overflow-hidden">
      <Sidebar
        isOpen={isOpen}
        collapsed={collapsed}
        onToggle={() => { setCollapsed(v => !v); setHovered(false); }}
        onMouseEnter={() => collapsed && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      />

      {/* Main wrapper — margin tracks the sidebar width smoothly */}
      <div
        className="flex-1 flex flex-col h-screen overflow-hidden"
        style={{
          marginLeft: `${sidebarW}px`,
          transition: 'margin-left 240ms cubic-bezier(0.4,0,0.2,1)',
        }}
      >
        <Topbar />
        <main className="flex-1 overflow-y-auto px-8 pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
