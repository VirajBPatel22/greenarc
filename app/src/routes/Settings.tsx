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
        <div className="w-64 border-r border-[#E4E7EE] bg-[#F9FAFB]/50 pr-6 pt-4 h-full flex flex-col">
          <h2 className="text-[18px] font-semibold text-[#132649] mb-6 px-4 mt-2">Settings & Support</h2>
          
          <nav className="flex flex-col gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all w-full text-left",
                  activeTab === tab.id
                    ? "bg-[#2D71F7] text-white shadow-sm"
                    : "text-[#666D80] hover:text-[#132649] hover:bg-white"
                )}
              >
                <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-white" : "text-[#666D80]")} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 overflow-y-auto pl-8 pt-6 pb-12">
          <div className="max-w-[800px]">
            
            {/* ── 1. Configuration Tab ── */}
            {activeTab === 'config' && (
              <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[20px] font-semibold text-[#132649] tracking-tight mb-2">Platform Configuration</h3>
                  <p className="text-[13px] text-[#666D80]">Set the core environmental and financial baselines for GreenArc Carbon MRI calculations.</p>
                </div>
                
                <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm p-6 flex flex-col gap-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-semibold text-[#132649]">Grid Emission Factor (kgCO₂/kWh)</label>
                      <input type="number" defaultValue={0.71} className="h-10 px-3 bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors" />
                      <p className="text-[11px] text-[#666D80]">Regional multiplier for Scope 2 emissions.</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-semibold text-[#132649]">Internal Carbon Price (₹/tCO₂e)</label>
                      <input type="number" defaultValue={2500} className="h-10 px-3 bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors" />
                      <p className="text-[11px] text-[#666D80]">Used to calculate 'At Risk' financial liability.</p>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] font-semibold text-[#132649]">Target SEC Baseline (kWh/t)</label>
                    <input type="number" defaultValue={45.0} className="h-10 px-3 bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors max-w-xs" />
                    <p className="text-[11px] text-[#666D80]">The ideal specific energy consumption benchmark for the facility.</p>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] font-semibold text-[#132649]">Default Compliance Standard</label>
                    <select className="h-10 px-3 bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors max-w-xs cursor-pointer">
                      <option>BRSR (India)</option>
                      <option>GHG Protocol</option>
                      <option>ISO 50001</option>
                    </select>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-10 px-6 text-[13px] font-semibold shadow-sm gap-2">
                      <Save className="w-4 h-4" /> Save Configuration
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. Alerts Tab ── */}
            {activeTab === 'alerts' && (
              <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[20px] font-semibold text-[#132649] tracking-tight mb-2">Alerts & Thresholds</h3>
                  <p className="text-[13px] text-[#666D80]">Configure logic triggers for machine warnings and fault notifications.</p>
                </div>

                <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm p-6 flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[14px] font-semibold text-[#132649]">Leak Loss Threshold</h4>
                      <p className="text-[12px] text-[#666D80] mt-0.5">Trigger 'Leaking' status if loss exceeds this limit.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="number" defaultValue={10} className="w-20 h-10 text-center bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors" />
                      <span className="text-[13px] text-[#666D80] font-medium">kWh / hour</span>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full"></div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[14px] font-semibold text-[#132649]">Critical SEC Warning</h4>
                      <p className="text-[12px] text-[#666D80] mt-0.5">Trigger 'Warning' status if SEC deviates by percentage.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="number" defaultValue={15} className="w-20 h-10 text-center bg-gray-50 border border-[#E4E7EE] rounded-lg text-[13px] outline-none focus:border-[#2D71F7] transition-colors" />
                      <span className="text-[13px] text-[#666D80] font-medium">% over baseline</span>
                    </div>
                  </div>

                  <div className="h-px bg-[#E4E7EE] w-full"></div>
                  
                  <div>
                    <h4 className="text-[14px] font-semibold text-[#132649] mb-4">Notification Channels</h4>
                    <div className="flex flex-col gap-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[13px] text-[#132649] font-medium">In-app notifications (Top bar bell icon)</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[13px] text-[#132649] font-medium">Email Alerts for Critical Faults</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 rounded text-[#2D71F7] border-[#E4E7EE]" />
                        <span className="text-[13px] text-[#132649] font-medium">SMS alerts (Engineers only)</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="pt-4 flex justify-end">
                    <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-10 px-6 text-[13px] font-semibold shadow-sm gap-2">
                      <Save className="w-4 h-4" /> Save Thresholds
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 3. Integrations Tab ── */}
            {activeTab === 'integrations' && (
              <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[20px] font-semibold text-[#132649] tracking-tight mb-2">IoT Connectors</h3>
                    <p className="text-[13px] text-[#666D80]">Manage data ingress sources from your industrial hardware.</p>
                  </div>
                  <Button className="bg-white border border-[#E4E7EE] hover:bg-gray-50 text-[#132649] rounded-xl h-10 px-4 text-[13px] font-semibold shadow-sm">
                    + Add Connector
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: 'Siemens SCADA v8', type: 'Modbus TCP', status: 'Online', lastSync: 'Just now', icon: Server },
                    { name: 'Schneider Smart Meter', type: 'OPC-UA', status: 'Online', lastSync: '2 min ago', icon: Cable },
                    { name: 'Legacy Pump Sensors', type: 'MQTT', status: 'Offline', lastSync: '4 hours ago', icon: AlertCircle },
                  ].map((conn, i) => (
                    <div key={i} className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-gray-50 border border-[#E4E7EE] flex items-center justify-center">
                          <conn.icon className="w-5 h-5 text-[#132649]" />
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border",
                          conn.status === 'Online' ? "bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/20" : "bg-red-50 text-red-600 border-red-200"
                        )}>
                          <span className={cn("w-1.5 h-1.5 rounded-full", conn.status === 'Online' ? "bg-[#146E3C]" : "bg-red-500")} />
                          {conn.status}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#132649]">{conn.name}</h4>
                        <p className="text-[12px] text-[#666D80] mt-1">Protocol: {conn.type}</p>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-[#E4E7EE]/60 mt-auto">
                        <span className="text-[11px] text-[#666D80]">Last Sync: {conn.lastSync}</span>
                        <button className="text-[#2D71F7] hover:text-blue-700 text-[12px] font-medium">Configure</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 4. RBAC Tab ── */}
            {activeTab === 'rbac' && (
              <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[20px] font-semibold text-[#132649] tracking-tight mb-2">Access Control (RBAC)</h3>
                    <p className="text-[13px] text-[#666D80]">Manage team members and role-based permissions.</p>
                  </div>
                  <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-10 px-4 text-[13px] font-semibold shadow-sm">
                    Invite Member
                  </Button>
                </div>

                <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-[#F9FAFB] border-b border-[#E4E7EE]">
                      <tr>
                        <th className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase">User</th>
                        <th className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase">Role</th>
                        <th className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase">Status</th>
                        <th className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Arjun Mehta', email: 'arjun@greenarc.com', role: 'Plant Manager', status: 'Active' },
                        { name: 'Sarah Connor', email: 'sarah@greenarc.com', role: 'Sustainability Officer', status: 'Active' },
                        { name: 'Vikram Singh', email: 'vikram@greenarc.com', role: 'Maintenance Engineer', status: 'Pending' },
                      ].map((u, i) => (
                        <tr key={i} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-gray-50/50">
                          <td className="py-4 px-6">
                            <p className="text-[13px] font-semibold text-[#132649]">{u.name}</p>
                            <p className="text-[12px] text-[#666D80] mt-0.5">{u.email}</p>
                          </td>
                          <td className="py-4 px-6">
                            <span className="inline-flex px-2.5 py-1 bg-gray-100 text-[#132649] text-[11px] font-medium rounded-lg border border-[#E4E7EE]">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className={cn(
                              "text-[12px] font-medium",
                              u.status === 'Active' ? "text-green-600" : "text-amber-600"
                            )}>
                              {u.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button className="text-[#666D80] hover:text-[#132649] text-[12px] font-medium">Edit</button>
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
              <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div>
                  <h3 className="text-[20px] font-semibold text-[#132649] tracking-tight mb-2">Help & Knowledge Base</h3>
                  <p className="text-[13px] text-[#666D80]">Find answers, read standard operating procedures, or contact support.</p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-5 h-5 text-[#666D80] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="Search SOPs, compliance guides, or FAQs..." 
                    className="w-full h-12 pl-12 pr-4 bg-white border border-[#E4E7EE] rounded-xl text-[14px] text-[#132649] shadow-sm outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7] group-hover:bg-[#2D71F7] group-hover:text-white transition-colors">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#132649]">Carbon Glossary</h4>
                    </div>
                    <p className="text-[13px] text-[#666D80] leading-relaxed">
                      Learn how SEC, tCO₂e, and Scope 1/2 emissions are calculated across your process units.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 group-hover:bg-green-500 group-hover:text-white transition-colors">
                        <FileText className="w-5 h-5" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#132649]">SOPs & Maintenance</h4>
                    </div>
                    <p className="text-[13px] text-[#666D80] leading-relaxed">
                      Standard operating procedures for fixing compressor leaks, tuning boilers, and more.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                        <PlayCircle className="w-5 h-5" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#132649]">Platform Tutorials</h4>
                    </div>
                    <p className="text-[13px] text-[#666D80] leading-relaxed">
                      Video guides on exporting BRSR compliance PDFs and analyzing the Asset Register.
                    </p>
                  </div>

                  <div className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm hover:border-[#2D71F7]/50 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                        <LifeBuoy className="w-5 h-5" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#132649]">IT Ticketing Support</h4>
                    </div>
                    <p className="text-[13px] text-[#666D80] leading-relaxed">
                      IoT sensor offline? Data not syncing? Raise a priority ticket to the GreenArc IT team.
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
