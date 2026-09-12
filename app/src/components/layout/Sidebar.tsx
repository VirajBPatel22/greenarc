import React, { useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen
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
  isOpen: boolean;      // computed by parent: !collapsed || hovered
  collapsed: boolean;   // pinned state
  onToggle: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function Sidebar({ isOpen, collapsed, onToggle, onMouseEnter, onMouseLeave }: SidebarProps) {
  return (
    <aside
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="flex-shrink-0 h-screen bg-[#F6F8FA] border-r border-[#E4E7EE] flex flex-col fixed left-0 top-0 overflow-y-auto overflow-x-hidden z-30 shadow-sm"
      style={{
        width: isOpen ? '256px' : '68px',
        transition: 'width 240ms cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      {/* Logo + Collapse Button */}
      <div className="flex items-center min-h-[72px] px-4 py-5 gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#2D71F7] flex items-center justify-center text-white font-bold shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        {/* Brand name — opacity + width transition */}
        <span
          className="font-bold text-xl tracking-tight text-[#132649] whitespace-nowrap overflow-hidden"
          style={{
            opacity: isOpen ? 1 : 0,
            maxWidth: isOpen ? '160px' : '0px',
            transition: 'opacity 200ms ease, max-width 240ms cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          GreenArc
        </span>

        {/* Pin/unpin toggle */}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg cursor-pointer text-[#666D80] hover:text-[#2D71F7] hover:bg-blue-50 shrink-0 ml-auto transition-all duration-150"
          style={{
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? 'auto' : 'none',
            transition: 'opacity 180ms ease',
          }}
          title={collapsed ? 'Pin sidebar open' : 'Collapse sidebar'}
        >
          {collapsed
            ? <PanelLeftOpen className="w-4.5 h-4.5" />
            : <PanelLeftClose className="w-[18px] h-[18px]" />
          }
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 pb-6 space-y-5">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            {/* Group label */}
            <h3
              className="px-2 text-[10px] font-bold text-[#666D80]/60 mb-1.5 uppercase tracking-widest whitespace-nowrap overflow-hidden"
              style={{
                opacity: isOpen ? 1 : 0,
                maxHeight: isOpen ? '24px' : '0px',
                marginBottom: isOpen ? '' : '0px',
                transition: 'opacity 180ms ease, max-height 240ms cubic-bezier(0.4,0,0.2,1)',
              }}
            >
              {group.title}
            </h3>

            {/* Divider when collapsed */}
            {!isOpen && idx > 0 && (
              <div className="border-t border-[#E4E7EE]/60 mx-3 mb-2" />
            )}

            <ul className="space-y-0.5">
              {group.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium group transition-all duration-150',
                        !isOpen && 'justify-center',
                        isActive
                          ? 'bg-white text-[#2D71F7] shadow-sm border border-[#E4E7EE]/70 font-semibold'
                          : 'text-[#666D80] hover:bg-white hover:text-[#132649] hover:shadow-sm hover:border hover:border-[#E4E7EE]/40'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={cn(
                            'w-[18px] h-[18px] shrink-0 transition-all duration-150 group-hover:scale-110',
                            isActive ? 'text-[#2D71F7]' : 'text-[#999DAA] group-hover:text-[#2D71F7]'
                          )}
                        />
                        <span
                          className="whitespace-nowrap overflow-hidden"
                          style={{
                            opacity: isOpen ? 1 : 0,
                            maxWidth: isOpen ? '180px' : '0px',
                            transition: 'opacity 180ms ease, max-width 240ms cubic-bezier(0.4,0,0.2,1)',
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

        {/* Pro Plan card */}
        <div
          className="mx-1 bg-gradient-to-br from-[#EAF1FE] to-white rounded-xl border border-[#D5E4FD] p-4 shadow-sm overflow-hidden"
          style={{
            opacity: isOpen ? 1 : 0,
            maxHeight: isOpen ? '200px' : '0px',
            padding: isOpen ? '' : '0px',
            marginTop: isOpen ? '' : '0px',
            transition: 'opacity 180ms ease, max-height 260ms cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <div className="w-8 h-8 rounded-lg bg-[#2D71F7]/10 text-[#2D71F7] flex items-center justify-center mb-3">
            <PlusSquare className="w-4 h-4" />
          </div>
          <h4 className="font-semibold text-sm text-[#132649] mb-1">Pro Plan</h4>
          <p className="text-[11px] text-[#666D80] leading-relaxed mb-4">
            Maximize insights and performance with full access & priority support
          </p>
          <Button className="w-full bg-[#2D71F7] hover:bg-blue-600 text-white text-xs py-1.5 h-8 rounded-lg">
            Upgrade Pro
          </Button>
        </div>
      </nav>
    </aside>
  );
}
