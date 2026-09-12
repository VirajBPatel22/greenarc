import React from 'react';
import { Search, Bell, Settings, Command } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Topbar() {
  return (
    <header className="h-[88px] px-8 flex items-center justify-between bg-[#F4F7F9]">
      <div>
        <h1 className="text-[22px] font-semibold text-[#132649] tracking-tight">Facility Overview</h1>
        <p className="text-[13px] text-[#666D80] mt-1">Updated from your July bill</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search className="w-[18px] h-[18px] text-[#666D80] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Everything..."
            className="w-[320px] h-11 pl-10 pr-14 bg-white border border-[#E4E7EE] rounded-xl text-[14px] text-[#132649] placeholder:text-[#666D80]/60 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 focus:border-[#2D71F7] transition-all"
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

        <div className="flex items-center gap-3">
          <button className="w-11 h-11 rounded-full bg-white border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors relative">
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          
          <Link to="/settings" className="w-11 h-11 rounded-full bg-white border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors">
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
