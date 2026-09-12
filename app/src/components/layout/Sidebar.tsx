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
  PlusSquare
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

export function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 h-screen bg-[#F6F8FA] border-r border-[#E4E7EE] flex flex-col fixed left-0 top-0 overflow-y-auto">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="w-8 h-8 rounded-lg bg-[#2D71F7] flex items-center justify-center text-white font-bold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="font-bold text-xl tracking-tight text-[#132649]">GreenArc</span>
        <div className="ml-auto p-1 rounded hover:bg-black/5 cursor-pointer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
            <line x1="9" x2="9" y1="3" y2="21"/>
          </svg>
        </div>
      </div>

      <nav className="flex-1 px-4 pb-6 space-y-6">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            <h3 className="px-2 text-xs font-semibold text-[#666D80]/70 mb-2 uppercase tracking-wider">
              {group.title}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        isActive 
                          ? "bg-white text-[#2D71F7] shadow-sm border border-[#E4E7EE]/50" 
                          : "text-[#666D80] hover:bg-white/50 hover:text-[#132649]"
                      )
                    }
                  >
                    <item.icon className={cn("w-[18px] h-[18px]")} />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="mt-8 mx-2 bg-white rounded-xl border border-[#E4E7EE]/50 p-4 shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2D71F7] flex items-center justify-center mb-3">
            <PlusSquare className="w-4 h-4" />
          </div>
          <h4 className="font-semibold text-sm text-[#132649] mb-1">Pro Plan</h4>
          <p className="text-xs text-[#666D80] leading-relaxed mb-4">
            Maximize insights and performance with full access & priority support
          </p>
          <Button className="w-full bg-[#2D71F7] hover:bg-blue-600 text-white text-xs py-1.5 h-8">
            Upgrade Pro
          </Button>
        </div>
      </nav>
    </aside>
  );
}
