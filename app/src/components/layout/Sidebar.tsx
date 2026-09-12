import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Database,
  LineChart,
  GitMerge,
  Sparkles,
  CalendarClock,
  FileText,
  Settings,
  HelpCircle,
  PlusSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navGroups = [
  {
    title: 'Overview',
    items: [
      { label: 'Facility Overview', icon: LayoutDashboard, href: '/dashboard' },
      { label: 'Asset Register', icon: Database, href: '/asset-register' },
      { label: 'Trend & Benchmark', icon: LineChart, href: '/trend' },
    ],
  },
  {
    title: 'Plant',
    items: [
      { label: 'Plant Flow', icon: GitMerge, href: '/plant-flow' },
      { label: 'Circular Advisor', icon: Sparkles, href: '/advisor' },
      { label: 'Action Plan', icon: CalendarClock, href: '/action-plan' },
    ],
  },
  {
    title: 'Reports',
    items: [
      { label: 'Compliance & Report', icon: FileText, href: '/reports' },
    ],
  },
  {
    title: 'Others',
    items: [
      { label: 'Settings', icon: Settings, href: '/settings' },
      { label: 'Help', icon: HelpCircle, href: '/help' },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-screen bg-[#F6F8FA] border-r border-[#E4E7EE] flex flex-col z-30 overflow-hidden"
      style={{
        width: collapsed ? '68px' : '256px',
        transition: 'width 280ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Logo row */}
      <div className="flex items-center h-[72px] px-4 shrink-0 border-b border-[#E4E7EE]/60">
        {/* Logo icon — always visible */}
        <div className="w-8 h-8 rounded-lg bg-[#2D71F7] flex items-center justify-center text-white shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        {/* Brand name — fades out when collapsed */}
        <span
          className="ml-3 font-bold text-[18px] tracking-tight text-[#132649] whitespace-nowrap"
          style={{
            opacity: collapsed ? 0 : 1,
            width: collapsed ? 0 : 'auto',
            overflow: 'hidden',
            transition: 'opacity 200ms ease, width 280ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          GreenArc
        </span>

        {/* Collapse / expand button — always at far right of the logo row */}
        <button
          onClick={onToggle}
          className={cn(
            'ml-auto w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
            'text-[#666D80] hover:text-[#2D71F7] hover:bg-[#EAF1FE] transition-colors duration-150'
          )}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <ChevronLeft className="w-4 h-4" />
          }
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2">
        {navGroups.map((group, idx) => (
          <div key={idx} className={idx > 0 ? 'mt-5' : ''}>
            {/* Group title — fades out */}
            <div
              className="px-2 mb-1 overflow-hidden"
              style={{
                maxHeight: collapsed ? '0px' : '24px',
                opacity: collapsed ? 0 : 1,
                transition: 'max-height 250ms ease, opacity 200ms ease',
              }}
            >
              <span className="text-[10px] font-bold text-[#666D80]/60 uppercase tracking-widest whitespace-nowrap">
                {group.title}
              </span>
            </div>

            {/* Divider shown when collapsed */}
            {collapsed && idx > 0 && (
              <div className="mx-3 mb-2 border-t border-[#E4E7EE]" />
            )}

            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 group',
                        collapsed && 'justify-center',
                        isActive
                          ? 'bg-white text-[#2D71F7] shadow-sm border border-[#E4E7EE]'
                          : 'text-[#666D80] hover:bg-white hover:text-[#132649] hover:shadow-sm'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={cn(
                            'w-[18px] h-[18px] shrink-0 transition-colors duration-150',
                            isActive
                              ? 'text-[#2D71F7]'
                              : 'text-[#9EA5B4] group-hover:text-[#2D71F7]'
                          )}
                        />
                        {/* Label fades out */}
                        <span
                          className="whitespace-nowrap overflow-hidden"
                          style={{
                            opacity: collapsed ? 0 : 1,
                            maxWidth: collapsed ? '0px' : '180px',
                            transition: 'opacity 200ms ease, max-width 280ms cubic-bezier(0.4, 0, 0.2, 1)',
                          }}
                        >
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pro Plan card — hidden when collapsed */}
      <div
        className="shrink-0 overflow-hidden"
        style={{
          maxHeight: collapsed ? '0px' : '200px',
          opacity: collapsed ? 0 : 1,
          transition: 'max-height 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease',
        }}
      >
        <div className="mx-3 mb-4 bg-gradient-to-br from-[#EAF1FE] to-white rounded-xl border border-[#D5E4FD] p-4">
          <div className="w-8 h-8 rounded-lg bg-[#2D71F7]/10 text-[#2D71F7] flex items-center justify-center mb-3">
            <PlusSquare className="w-4 h-4" />
          </div>
          <h4 className="font-semibold text-sm text-[#132649] mb-1">Pro Plan</h4>
          <p className="text-[11px] text-[#666D80] leading-relaxed mb-3">
            Maximize insights and performance with full access & priority support
          </p>
          <Button className="w-full bg-[#2D71F7] hover:bg-blue-600 text-white text-xs h-8 rounded-lg">
            Upgrade Pro
          </Button>
        </div>
      </div>
    </aside>
  );
}
