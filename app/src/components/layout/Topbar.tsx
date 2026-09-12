import { useState, useRef, useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Search, Bell, Settings, Command, Check, X, Circle, Settings as SettingsIcon, User, HelpCircle, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export type ActivityKind = 'alert' | 'offline' | 'insight' | 'report' | 'invite' | 'comment';
export type ActivityTab = 'all' | 'new' | 'alerts' | 'insights';

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  actor: { name: string; initials: string; avatar?: string };
  workspace: string;
  summary: string;
  timestamp: string;
  isNew: boolean;
  isAlert: boolean;
  isInsight: boolean;
}

const KindColorMap: Record<ActivityKind, string> = {
  alert: 'bg-red-50 text-red-600 border-red-200',
  offline: 'bg-amber-50 text-amber-600 border-amber-200',
  insight: 'bg-blue-50 text-[#2D71F7] border-blue-200',
  report: 'bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/30',
  invite: 'bg-gray-100 text-[#132649] border-[#E4E7EE]',
  comment: 'bg-gray-100 text-[#132649] border-[#E4E7EE]',
};

const KindLabelMap: Record<ActivityKind, string> = {
  alert: 'Critical',
  offline: 'Offline',
  insight: 'Advisor',
  report: 'Report',
  invite: 'Invite',
  comment: 'Comment',
};

const defaultItems: ActivityItem[] = [
  {
    id: '1',
    kind: 'alert',
    actor: { name: 'Compressor C-4', initials: 'C4' },
    workspace: 'Pneumatic System',
    summary: 'Air Leak Detected: Asset is losing >10 kWh/hr. Flagged as Leaking.',
    timestamp: '10 min ago',
    isNew: true,
    isAlert: true,
    isInsight: false,
  },
  {
    id: '2',
    kind: 'offline',
    actor: { name: 'Legacy Pump', initials: 'LP' },
    workspace: 'Water Intake',
    summary: 'MQTT connection lost for 4 hours. No live data incoming.',
    timestamp: '4 hours ago',
    isNew: true,
    isAlert: true,
    isInsight: false,
  },
  {
    id: '3',
    kind: 'insight',
    actor: { name: 'Circular Advisor', initials: 'AI', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Insight&backgroundColor=2D71F7' },
    workspace: 'Optimization Engine',
    summary: 'Replacing Valve B seals could lower scope 2 emissions by 2.4%.',
    timestamp: '1 day ago',
    isNew: true,
    isAlert: false,
    isInsight: true,
  },
  {
    id: '4',
    kind: 'invite',
    actor: { name: 'Sarah Connor', initials: 'SC', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=Sarah&backgroundColor=e3f7f2' },
    workspace: 'Team Management',
    summary: 'Accepted your invitation to join as Sustainability Officer.',
    timestamp: '2 days ago',
    isNew: false,
    isAlert: false,
    isInsight: false,
  },
  {
    id: '5',
    kind: 'report',
    actor: { name: 'System Auto-Gen', initials: 'SYS' },
    workspace: 'Compliance',
    summary: 'Monthly BRSR Core compliance PDF is ready for download.',
    timestamp: '2 days ago',
    isNew: false,
    isAlert: false,
    isInsight: false,
  },
  {
    id: '6',
    kind: 'comment',
    actor: { name: 'Vikram Singh', initials: 'VS' },
    workspace: 'Action Plan',
    summary: '"I have ordered the replacement seals for Valve B. Arriving tomorrow."',
    timestamp: '3 days ago',
    isNew: false,
    isAlert: false,
    isInsight: false,
  },
];

interface TopbarProps {
  /** Supplied only below 768, where the rail is an overlay. */
  onOpenNav?: () => void;
  navIcon?: LucideIcon;
  title?: string;
  subtitle?: string;
}

export function Topbar({ onOpenNav, navIcon: NavIcon, title, subtitle }: TopbarProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();

  // Watermelon UI States
  const [items, setItems] = useState<ActivityItem[]>(defaultItems);
  const [activeTab, setActiveTab] = useState<ActivityTab>('all');
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  // Close dropdowns if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
  };

  const handleClearNew = () => {
    setItems(items.map(item => ({ ...item, isNew: false })));
  };

  const visible = items.filter((i) => !dismissed.has(i.id));
  const newCount = visible.filter((i) => i.isNew).length;
  const alertCount = visible.filter((i) => i.isAlert).length;
  const insightCount = visible.filter((i) => i.isInsight).length;

  const filtered =
    activeTab === 'all'
      ? visible
      : activeTab === 'new'
        ? visible.filter((i) => i.isNew)
        : activeTab === 'alerts'
          ? visible.filter((i) => i.isAlert)
          : visible.filter((i) => i.isInsight);

  const tabs: { id: ActivityTab; label: string; count?: number }[] = [
    { id: 'all', label: 'All', count: visible.length },
    { id: 'new', label: 'New', count: newCount },
    { id: 'alerts', label: 'Alerts', count: alertCount },
    { id: 'insights', label: 'Insights', count: insightCount },
  ];

  return (
    <header className="relative z-50 flex min-h-[72px] items-center justify-between gap-4 bg-[#F4F7F9] px-4 py-3 sm:px-6 xl:h-[88px] xl:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* Only rendered below 768, where the rail has left the layout. */}
        {onOpenNav && NavIcon && (
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Open navigation"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E7EE] bg-white text-[#132649] transition-colors hover:bg-[#F6F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D71F7]/40"
          >
            <NavIcon className="h-[18px] w-[18px]" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-[18px] font-semibold tracking-tight text-[#132649] xl:text-[22px]">
            {title ?? 'Facility Overview'}
          </h1>
          <p className="truncate text-[13px] text-[#666D80] xl:mt-1">
            {subtitle ?? 'Updated from your July bill'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 xl:gap-6">
        {/* Search: full field on a wide screen, an icon button below lg, so it
            never competes with the title for room. */}
        <div className="relative group hidden lg:block">
          <Search className="w-[18px] h-[18px] text-[#666D80] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Everything..."
            className="h-11 w-[240px] xl:w-[320px] pl-10 pr-14 bg-white border border-[#E4E7EE] rounded-xl text-[14px] text-[#132649] placeholder:text-[#666D80]/60 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 focus:border-[#2D71F7] transition-all shadow-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <kbd className="inline-flex items-center justify-center w-5 h-5 bg-[#F6F8FA] border border-[#E4E7EE] rounded text-[11px] text-[#666D80] font-sans">
              <Command className="w-3 h-3" />
            </kbd>
            <kbd className="inline-flex items-center justify-center w-5 h-5 bg-[#F6F8FA] border border-[#E4E7EE] rounded text-[11px] text-[#666D80] font-sans font-medium">
              K
            </kbd>
          </div>
        </div>

        <button
          type="button"
          aria-label="Search"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E7EE] bg-white text-[#132649] transition-colors hover:bg-[#F6F8FA] lg:hidden"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>

        {/* Action Icons */}
        <div className="flex items-center gap-3">
          
          {/* Notification Dropdown Container */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsNotifOpen((prev) => !prev);
                setIsProfileOpen(false); // Close other menu
              }}
              className={cn(
                "w-11 h-11 rounded-full bg-white border flex items-center justify-center transition-colors relative shadow-sm",
                isNotifOpen ? "border-[#2D71F7] text-[#2D71F7] bg-blue-50/50" : "border-[#E4E7EE] text-[#666D80] hover:text-[#132649] hover:bg-gray-50"
              )}
            >
              <Bell className="w-[18px] h-[18px]" />
              {newCount > 0 && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>

            {/* Popover Panel - Watermelon UI Structure */}
            {isNotifOpen && (
              <div className="absolute right-0 top-14 w-[min(420px,calc(100vw-2rem))] bg-white rounded-3xl border border-[#E4E7EE] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                {/* Header */}
                <div className="px-5 py-4 bg-[#F9FAFB]/50 border-b border-[#E4E7EE]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100/50 text-[#2D71F7] flex h-10 w-10 items-center justify-center rounded-xl">
                        <Bell className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-[#132649] text-[16px] font-bold tracking-tight">
                          Activity
                        </h2>
                        <p className="text-[#666D80] text-[12px] font-medium mt-0.5">
                          {newCount > 0 ? `${newCount} new` : 'All caught up'} ·{' '}
                          {visible.length} total
                        </p>
                      </div>
                    </div>
                    <button
                      className="text-[#2D71F7] hover:bg-blue-50 h-8 flex items-center gap-1.5 rounded-lg px-3 text-[12px] font-bold transition-colors"
                      onClick={handleClearNew}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Clear new
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors',
                          activeTab === tab.id
                            ? 'bg-[#2D71F7] text-white shadow-sm'
                            : 'text-[#666D80] hover:bg-blue-50 hover:text-[#2D71F7]'
                        )}
                      >
                        {tab.label}
                        {tab.count !== undefined && tab.count > 0 && (
                          <span
                            className={cn(
                              'flex h-4 min-w-[16px] items-center justify-center rounded-full text-[11px] font-bold px-1',
                              activeTab === tab.id
                                ? 'bg-white/20 text-white'
                                : 'bg-gray-200 text-[#666D80]'
                            )}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* List */}
                <div className="h-[360px] overflow-y-auto w-full">
                  {filtered.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <div className="bg-gray-100 flex h-14 w-14 items-center justify-center rounded-full">
                        <Bell className="text-[#666D80] h-6 w-6 opacity-40" />
                      </div>
                      <p className="text-[#666D80] text-[13px] font-medium">
                        Nothing here
                      </p>
                    </div>
                  ) : (
                    <div className="py-2">
                      {filtered.map((item, idx) => (
                        <div key={item.id}>
                          <div className="group relative flex gap-3 px-5 py-4 transition-colors duration-150 hover:bg-gray-50/60">
                            
                            {/* Avatar */}
                            <div className="relative shrink-0">
                              <div className="h-10 w-10 rounded-full bg-gray-100 border border-[#E4E7EE] overflow-hidden flex items-center justify-center shadow-sm">
                                {item.actor.avatar ? (
                                  <img src={item.actor.avatar} alt={item.actor.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[#666D80] text-[13px] font-bold">
                                    {item.actor.initials}
                                  </span>
                                )}
                              </div>
                              {item.isNew && (
                                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#2D71F7] border-2 border-white rounded-full"></div>
                              )}
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="text-[#132649] text-[13px] font-bold">
                                    {item.actor.name}
                                  </span>
                                  <span
                                    className={cn(
                                      'px-1.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border',
                                      KindColorMap[item.kind]
                                    )}
                                  >
                                    {KindLabelMap[item.kind]}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                  <span className="text-[#666D80] text-[11px] font-medium">
                                    {item.timestamp}
                                  </span>
                                  <button
                                    onClick={() => handleDismiss(item.id)}
                                    className="text-gray-300 hover:text-red-500 rounded opacity-0 transition-opacity group-hover:opacity-100"
                                    aria-label="Dismiss"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-[#666D80] mt-0.5 text-[11px] font-bold uppercase tracking-wider">
                                {item.workspace}
                              </p>

                              <p className="text-[#132649] mt-1.5 text-[13px] font-medium leading-relaxed">
                                {item.summary}
                              </p>
                            </div>
                          </div>
                          {idx < filtered.length - 1 && (
                            <div className="mx-5 border-t border-[#E4E7EE]/60" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="border-t border-[#E4E7EE] px-5 py-3.5 bg-[#F9FAFB]/50">
                  <div className="flex w-full items-center justify-between">
                    <div className="text-[#666D80] flex items-center gap-1.5 text-[12px] font-medium">
                      <Circle className="text-[#2D71F7] h-2 w-2 fill-current" />
                      <span>{newCount > 0 ? `${newCount} unread` : 'Up to date'}</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsNotifOpen(false);
                        navigate('/settings');
                      }}
                      className="text-[#666D80] hover:text-[#132649] flex items-center gap-1 rounded-lg px-2 text-[12px] font-bold transition-colors"
                    >
                      <SettingsIcon className="h-3.5 w-3.5" />
                      Manage History
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <Link to="/settings" className="w-11 h-11 rounded-full bg-white border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors shadow-sm">
            <Settings className="w-[18px] h-[18px]" />
          </Link>
          
          {/* Profile Dropdown Container */}
          <div className="relative" ref={profileRef}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsProfileOpen((prev) => !prev);
                setIsNotifOpen(false); // Close other menu
              }}
              className={cn(
                "w-11 h-11 rounded-full overflow-hidden border-2 shadow-sm transition-all",
                isProfileOpen ? "border-[#2D71F7] ring-2 ring-[#2D71F7]/20" : "border-white ring-1 ring-[#E4E7EE]"
              )}
            >
              <img 
                src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e3f7f2" 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 top-14 w-[280px] bg-white rounded-2xl border border-[#E4E7EE] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                
                {/* Header Profile Info */}
                <div className="p-5 border-b border-[#E4E7EE] bg-[#F9FAFB]/50 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                    <img 
                      src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e3f7f2" 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-[#132649] leading-tight">Arjun Mehta</h3>
                    <p className="text-[12px] font-medium text-[#666D80] mt-0.5">Plant Manager</p>
                    <p className="text-[11px] text-[#666D80]/80">arjun@greenarc.com</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-2">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#132649] hover:bg-blue-50/50 hover:text-[#2D71F7] transition-colors text-[13px] font-bold">
                    <User className="w-4 h-4" />
                    My Profile
                  </button>
                  <button 
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#132649] hover:bg-blue-50/50 hover:text-[#2D71F7] transition-colors text-[13px] font-bold"
                  >
                    <SettingsIcon className="w-4 h-4" />
                    Account Settings
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#132649] hover:bg-blue-50/50 hover:text-[#2D71F7] transition-colors text-[13px] font-bold">
                    <HelpCircle className="w-4 h-4" />
                    Help & Support
                  </button>
                </div>

                {/* Logout */}
                <div className="p-2 border-t border-[#E4E7EE] bg-gray-50/50">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors text-[13px] font-bold">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
