import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Settings, Command, AlertTriangle, FileText, ServerOff, Sparkles, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Topbar() {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = [
    {
      id: 1,
      title: 'Air Leak Detected',
      desc: 'Compressor C-4 is losing >10 kWh/hr. Asset flagged as Leaking.',
      time: '10 min ago',
      icon: AlertTriangle,
      color: 'text-red-600',
      bg: 'bg-red-50 border-red-100',
      unread: true,
    },
    {
      id: 2,
      title: 'Legacy Pump Offline',
      desc: 'MQTT connection lost for 4 hours. No live data incoming.',
      time: '4 hours ago',
      icon: ServerOff,
      color: 'text-amber-600',
      bg: 'bg-amber-50 border-amber-100',
      unread: true,
    },
    {
      id: 3,
      title: 'Circular Advisor Insight',
      desc: 'Replacing Valve B seals could lower scope 2 emissions by 2.4%.',
      time: '1 day ago',
      icon: Sparkles,
      color: 'text-[#2D71F7]',
      bg: 'bg-blue-50 border-blue-100',
      unread: true,
    },
    {
      id: 4,
      title: 'BRSR Report Generated',
      desc: 'Your monthly compliance PDF is ready for download.',
      time: '2 days ago',
      icon: FileText,
      color: 'text-[#146E3C]',
      bg: 'bg-[#E3F7F2] border-[#146E3C]/20',
      unread: false,
    }
  ];

  const handleMarkAllRead = () => {
    setUnreadCount(0);
  };

  return (
    <header className="h-[88px] px-8 flex items-center justify-between bg-[#F4F7F9]">
      <div>
        <h1 className="text-[22px] font-semibold text-[#132649] tracking-tight">Facility Overview</h1>
        <p className="text-[13px] text-[#666D80] mt-1">Updated from your July bill</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Search Bar */}
        <div className="relative group">
          <Search className="w-[18px] h-[18px] text-[#666D80] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Everything..."
            className="w-[320px] h-11 pl-10 pr-14 bg-white border border-[#E4E7EE] rounded-xl text-[14px] text-[#132649] placeholder:text-[#666D80]/60 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 focus:border-[#2D71F7] transition-all shadow-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <kbd className="inline-flex items-center justify-center w-5 h-5 bg-[#F6F8FA] border border-[#E4E7EE] rounded text-[10px] text-[#666D80] font-sans">
              <Command className="w-3 h-3" />
            </kbd>
            <kbd className="inline-flex items-center justify-center w-5 h-5 bg-[#F6F8FA] border border-[#E4E7EE] rounded text-[10px] text-[#666D80] font-sans font-medium">
              K
            </kbd>
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-3">
          
          {/* Notification Dropdown Container */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className={cn(
                "w-11 h-11 rounded-full bg-white border flex items-center justify-center transition-colors relative shadow-sm",
                isNotifOpen ? "border-[#2D71F7] text-[#2D71F7] bg-blue-50/50" : "border-[#E4E7EE] text-[#666D80] hover:text-[#132649] hover:bg-gray-50"
              )}
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>

            {/* Popover Panel */}
            {isNotifOpen && (
              <div className="absolute right-0 top-14 w-[380px] bg-white rounded-2xl border border-[#E4E7EE] shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[#E4E7EE] bg-[#F9FAFB]/50">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-bold text-[#132649]">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 bg-[#2D71F7] text-white text-[10px] font-bold rounded-full">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handleMarkAllRead} className="text-[12px] font-semibold text-[#2D71F7] hover:text-blue-700 transition-colors">
                      Mark all as read
                    </button>
                    <div className="w-px h-3 bg-[#E4E7EE]"></div>
                    <button onClick={() => setIsNotifOpen(false)} className="text-[#666D80] hover:text-[#132649]">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* List */}
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.map((notif, idx) => (
                    <div 
                      key={notif.id}
                      className={cn(
                        "p-4 border-b border-[#E4E7EE]/60 last:border-0 hover:bg-gray-50/50 transition-colors cursor-pointer flex gap-4",
                        notif.unread && unreadCount > 0 ? "bg-blue-50/20" : ""
                      )}
                    >
                      <div className={cn("w-10 h-10 rounded-full border flex items-center justify-center shrink-0", notif.bg, notif.color)}>
                        <notif.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <h4 className={cn("text-[13px] font-bold text-[#132649] truncate", notif.unread && unreadCount > 0 && "text-[#2D71F7]")}>
                            {notif.title}
                          </h4>
                          <span className="text-[11px] font-medium text-[#666D80] shrink-0 ml-2">
                            {notif.time}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#666D80] leading-snug">
                          {notif.desc}
                        </p>
                      </div>
                      {notif.unread && unreadCount > 0 && (
                        <div className="w-2 h-2 rounded-full bg-[#2D71F7] mt-1.5 shrink-0"></div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-[#E4E7EE] bg-[#F9FAFB]/50 text-center">
                  <button className="text-[12px] font-bold text-[#132649] hover:text-[#2D71F7] transition-colors">
                    View All Activity History →
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <Link to="/settings" className="w-11 h-11 rounded-full bg-white border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors shadow-sm">
            <Settings className="w-[18px] h-[18px]" />
          </Link>
          
          <button className="w-11 h-11 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-[#E4E7EE]">
            <img 
              src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e3f7f2" 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
