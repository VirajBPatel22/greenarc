import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  Settings, Bell, Plug, Users, HelpCircle, 
  Save, AlertCircle, FileText, PlayCircle, LifeBuoy,
  Server, Cable, BookOpen, Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'config' | 'alerts' | 'integrations' | 'rbac' | 'help'>('config');

  const tabs = [
    { id: 'config', label: 'Platform Configuration', icon: Settings },
    { id: 'alerts', label: 'Alerts & Thresholds', icon: Bell },
    { id: 'integrations', label: 'IoT Connectors', icon: Plug },
    { id: 'rbac', label: 'Access Control (RBAC)', icon: Users },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ] as const;

  return (
    <DashboardLayout>
      <div className="flex h-full animate-in fade-in duration-200">
        
        {/* Left Sidebar for Settings Navigation */}
        <div className="w-80 border-r border-[#E4E7EE] bg-[#F9FAFB]/50 pr-8 pt-8 h-full flex flex-col">
          <h2 className="text-[22px] font-bold text-[#132649] mb-8 px-5">Settings</h2>
          
          <nav className="flex flex-col gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-4 px-5 py-3.5 rounded-xl text-[15px] font-semibold transition-all w-full text-left",
                  activeTab === tab.id
                    ? "bg-[#2D71F7] text-white shadow-md"
                    : "text-[#666D80] hover:text-[#132649] hover:bg-white"
                )}
              >
                <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-white" : "text-[#666D80]")} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 overflow-y-auto pl-12 pt-8 pb-16">
          <div className="max-w-[1000px]">
            
            {/* ── 1. Configuration Tab ── */}
            {activeTab === 'config' && (
              <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[28px] font-bold text-[#132649] tracking-tight mb-3">Platform Configuration</h3>
                  <p className="text-[15px] text-[#666D80] leading-relaxed">
                    Set up your plant's core baseline data. This helps us accurately calculate your carbon footprint and financial risk across all machines.
                  </p>
                </div>
                
                <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
                  <div className="grid grid-cols-2 gap-10">
                    <div className="flex flex-col gap-3">
                      <label className="text-[15px] font-bold text-[#132649]">Grid Emission Factor (kgCO₂/kWh)</label>
                      <input type="number" defaultValue={0.71} step={0.01} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-medium text-[#132649] outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all" />
                      <p className="text-[13px] text-[#666D80]">Depends on your local electricity grid. We use this to calculate Scope 2 emissions.</p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="text-[15px] font-bold text-[#132649]">Internal Carbon Price (₹/tCO₂e)</label>
                      <input type="number" defaultValue={2500} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-medium text-[#132649] outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all" />
                      <p className="text-[13px] text-[#666D80]">How much does a ton of carbon cost your company? This drives the 'At Risk' metric.</p>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[15px] font-bold text-[#132649]">Target SEC Baseline (kWh/t)</label>
                    <input type="number" defaultValue={45.0} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-medium text-[#132649] outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all max-w-[300px]" />
                    <p className="text-[13px] text-[#666D80]">Your factory's ideal energy consumption rate. Machines running above this will be flagged.</p>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[15px] font-bold text-[#132649]">Default Compliance Standard</label>
                    <select className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-medium text-[#132649] outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all max-w-[300px] cursor-pointer appearance-none">
                      <option>BRSR (India)</option>
                      <option>GHG Protocol</option>
                      <option>ISO 50001</option>
                    </select>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-12 px-8 text-[15px] font-bold shadow-md gap-2">
                      <Save className="w-5 h-5" /> Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. Alerts Tab ── */}
            {activeTab === 'alerts' && (
              <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[28px] font-bold text-[#132649] tracking-tight mb-3">Alerts & Thresholds</h3>
                  <p className="text-[15px] text-[#666D80] leading-relaxed">
                    Decide exactly when a machine should trigger a warning. Adjust these sensitivity levels based on your maintenance cycles.
                  </p>
                </div>

                <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[16px] font-bold text-[#132649]">Leak Loss Threshold</h4>
                      <p className="text-[14px] text-[#666D80] mt-1">If air/gas leak loss exceeds this amount, mark the machine as 'Leaking'.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <input type="number" defaultValue={10} className="w-24 h-12 text-center bg-gray-50 border border-[#E4E7EE] rounded-xl text-[16px] font-bold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
                      <span className="text-[15px] text-[#666D80] font-medium w-24">kWh / hour</span>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full"></div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[16px] font-bold text-[#132649]">Critical SEC Warning</h4>
                      <p className="text-[14px] text-[#666D80] mt-1">Mark a machine as 'Warning' if its energy consumption jumps this far above baseline.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <input type="number" defaultValue={15} className="w-24 h-12 text-center bg-gray-50 border border-[#E4E7EE] rounded-xl text-[16px] font-bold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
                      <span className="text-[15px] text-[#666D80] font-medium w-24">% over limit</span>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full"></div>
                  
                  <div>
                    <h4 className="text-[16px] font-bold text-[#132649] mb-5">How should we notify you?</h4>
                    <div className="flex flex-col gap-5">
                      <label className="flex items-center gap-4 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[15px] text-[#132649] font-medium">In-app notifications (Bell icon)</span>
                      </label>
                      <label className="flex items-center gap-4 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[15px] text-[#132649] font-medium">Email Alerts for Critical Faults</span>
                      </label>
                      <label className="flex items-center gap-4 cursor-pointer">
                        <input type="checkbox" className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[15px] text-[#132649] font-medium">SMS alerts (For on-site engineers only)</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="pt-6 flex justify-end">
                    <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-12 px-8 text-[15px] font-bold shadow-md gap-2">
                      <Save className="w-5 h-5" /> Save Thresholds
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 3. Integrations Tab ── */}
            {activeTab === 'integrations' && (
              <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[28px] font-bold text-[#132649] tracking-tight mb-3">IoT Connectors</h3>
                    <p className="text-[15px] text-[#666D80] leading-relaxed">
                      Connect your SCADA systems, smart meters, and legacy hardware directly to GreenArc.
                    </p>
                  </div>
                  <Button className="bg-white border-2 border-[#E4E7EE] hover:bg-gray-50 text-[#132649] rounded-xl h-12 px-6 text-[15px] font-bold shadow-sm">
                    + Add New Connector
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {[
                    { name: 'Siemens SCADA v8', type: 'Modbus TCP', status: 'Online', lastSync: 'Just now', icon: Server },
                    { name: 'Schneider Smart Meter', type: 'OPC-UA', status: 'Online', lastSync: '2 min ago', icon: Cable },
                    { name: 'Legacy Pump Sensors', type: 'MQTT', status: 'Offline', lastSync: '4 hours ago', icon: AlertCircle },
                  ].map((conn, i) => (
                    <div key={i} className="bg-white border border-[#E4E7EE] rounded-3xl p-6 shadow-sm flex flex-col gap-6">
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#E4E7EE] flex items-center justify-center shadow-sm">
                          <conn.icon className="w-6 h-6 text-[#132649]" />
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold border uppercase tracking-wider",
                          conn.status === 'Online' ? "bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/20" : "bg-red-50 text-red-600 border-red-200"
                        )}>
                          <span className={cn("w-2 h-2 rounded-full", conn.status === 'Online' ? "bg-[#146E3C]" : "bg-red-500")} />
                          {conn.status}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-[18px] font-bold text-[#132649]">{conn.name}</h4>
                        <p className="text-[14px] text-[#666D80] mt-1.5 font-medium">Protocol: {conn.type}</p>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-[#E4E7EE]/60 mt-auto">
                        <span className="text-[13px] text-[#666D80] font-medium">Last Sync: {conn.lastSync}</span>
                        <button className="text-[#2D71F7] hover:text-blue-700 text-[14px] font-bold">Configure →</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 4. RBAC Tab ── */}
            {activeTab === 'rbac' && (
              <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[28px] font-bold text-[#132649] tracking-tight mb-3">Team Access</h3>
                    <p className="text-[15px] text-[#666D80] leading-relaxed">
                      Invite your engineers and officers. Control who can edit configurations versus who just views reports.
                    </p>
                  </div>
                  <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-12 px-6 text-[15px] font-bold shadow-md">
                    + Invite Team Member
                  </Button>
                </div>

                <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-[#F9FAFB] border-b border-[#E4E7EE]">
                      <tr>
                        <th className="py-4 px-8 text-[12px] font-bold text-[#666D80] uppercase tracking-wider">User</th>
                        <th className="py-4 px-8 text-[12px] font-bold text-[#666D80] uppercase tracking-wider">Role</th>
                        <th className="py-4 px-8 text-[12px] font-bold text-[#666D80] uppercase tracking-wider">Status</th>
                        <th className="py-4 px-8 text-[12px] font-bold text-[#666D80] uppercase tracking-wider text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Arjun Mehta', email: 'arjun@greenarc.com', role: 'Plant Manager', status: 'Active' },
                        { name: 'Sarah Connor', email: 'sarah@greenarc.com', role: 'Sustainability Officer', status: 'Active' },
                        { name: 'Vikram Singh', email: 'vikram@greenarc.com', role: 'Maintenance Engineer', status: 'Pending' },
                      ].map((u, i) => (
                        <tr key={i} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-gray-50/50 transition-colors">
                          <td className="py-5 px-8">
                            <p className="text-[15px] font-bold text-[#132649]">{u.name}</p>
                            <p className="text-[13px] font-medium text-[#666D80] mt-1">{u.email}</p>
                          </td>
                          <td className="py-5 px-8">
                            <span className="inline-flex px-3 py-1.5 bg-gray-100 text-[#132649] text-[13px] font-bold rounded-lg border border-[#E4E7EE]">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-5 px-8">
                            <span className={cn(
                              "text-[14px] font-bold",
                              u.status === 'Active' ? "text-green-600" : "text-amber-600"
                            )}>
                              {u.status}
                            </span>
                          </td>
                          <td className="py-5 px-8 text-right">
                            <button className="text-[#666D80] hover:text-[#132649] text-[14px] font-bold">Edit</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── 5. Help & Support Tab ── */}
            {activeTab === 'help' && (
              <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[28px] font-bold text-[#132649] tracking-tight mb-3">Help & Knowledge Base</h3>
                  <p className="text-[15px] text-[#666D80] leading-relaxed">
                    Stuck on something? Browse our standard operating procedures, watch a quick tutorial, or reach out to our team.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative mb-2">
                  <Search className="w-6 h-6 text-[#666D80] absolute left-5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="Search SOPs, compliance guides, or FAQs..." 
                    className="w-full h-14 pl-14 pr-6 bg-white border border-[#E4E7EE] rounded-2xl text-[16px] font-medium text-[#132649] shadow-sm outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white border border-[#E4E7EE] rounded-3xl p-6 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-5 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#2D71F7] group-hover:bg-[#2D71F7] group-hover:text-white transition-colors">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <h4 className="text-[18px] font-bold text-[#132649]">Carbon Glossary</h4>
                    </div>
                    <p className="text-[14px] text-[#666D80] font-medium leading-relaxed">
                      Brush up on how SEC, tCO₂e, and Scope 1/2 emissions are calculated across your specific process units.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-3xl p-6 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-5 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 group-hover:bg-green-500 group-hover:text-white transition-colors">
                        <FileText className="w-6 h-6" />
                      </div>
                      <h4 className="text-[18px] font-bold text-[#132649]">SOPs & Maintenance</h4>
                    </div>
                    <p className="text-[14px] text-[#666D80] font-medium leading-relaxed">
                      Step-by-step standard operating procedures for fixing compressor leaks, tuning boilers, and stopping waste.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-3xl p-6 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-5 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                        <PlayCircle className="w-6 h-6" />
                      </div>
                      <h4 className="text-[18px] font-bold text-[#132649]">Platform Tutorials</h4>
                    </div>
                    <p className="text-[14px] text-[#666D80] font-medium leading-relaxed">
                      Quick video guides on how to export BRSR compliance PDFs and analyze historical data in the Asset Register.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-3xl p-6 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-5 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                        <LifeBuoy className="w-6 h-6" />
                      </div>
                      <h4 className="text-[18px] font-bold text-[#132649]">IT Ticketing Support</h4>
                    </div>
                    <p className="text-[14px] text-[#666D80] font-medium leading-relaxed">
                      Is a SCADA sensor offline? Data not syncing? Raise a priority support ticket directly to the GreenArc IT team.
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
