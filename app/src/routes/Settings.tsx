import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  Save, AlertCircle, Server, Cable
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 pb-16 animate-in fade-in duration-200 w-full max-w-[1200px] mx-auto pt-6">
        
        {/* Page Header */}
        <div className="mb-2">
          <h1 className="text-[24px] font-bold text-[#132649] tracking-tight">Platform Settings</h1>
          <p className="text-[14px] text-[#666D80] mt-1">Manage configurations, alerts, hardware connections, and team access across your facility.</p>
        </div>

        {/* ── 1. Configuration Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
          <div>
            <h3 className="text-[18px] font-bold text-[#132649]">Environmental & Financial Baselines</h3>
            <p className="text-[13px] text-[#666D80] mt-1">These values drive the calculations for carbon footprint and financial risk algorithms.</p>
          </div>
          
          <div className="grid grid-cols-2 gap-10">
            <div className="flex flex-col gap-3">
              <label className="text-[14px] font-bold text-[#132649]">Grid Emission Factor (kgCO₂/kWh)</label>
              <input type="number" defaultValue={0.71} step={0.01} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
              <p className="text-[12px] text-[#666D80]">Determines how electricity consumption translates into Scope 2 carbon emissions.</p>
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-[14px] font-bold text-[#132649]">Internal Carbon Price (₹/tCO₂e)</label>
              <input type="number" defaultValue={2500} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
              <p className="text-[12px] text-[#666D80]">The projected cost per ton of carbon. Used to calculate the 'At Risk' financial penalty.</p>
            </div>
          </div>

          <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

          <div className="flex flex-col gap-3">
            <label className="text-[14px] font-bold text-[#132649]">Target SEC Baseline (kWh/t)</label>
            <input type="number" defaultValue={45.0} className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all max-w-[300px]" />
            <p className="text-[12px] text-[#666D80]">The ideal specific energy consumption benchmark for this manufacturing unit.</p>
          </div>

          <div className="h-px bg-[#E4E7EE] w-full my-2"></div>

          <div className="flex flex-col gap-3">
            <label className="text-[14px] font-bold text-[#132649]">Default Compliance Standard</label>
            <select className="h-12 px-4 bg-gray-50 border border-[#E4E7EE] rounded-xl text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all max-w-[300px] cursor-pointer appearance-none">
              <option>BRSR Core (India)</option>
              <option>GHG Protocol</option>
              <option>ISO 50001</option>
            </select>
            <p className="text-[12px] text-[#666D80]">The default framework used when exporting compliance PDFs and logs.</p>
          </div>

          <div className="pt-2 flex justify-end">
            <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-12 px-8 text-[14px] font-bold shadow-sm gap-2 transition-all">
              <Save className="w-4 h-4" /> Save Configuration
            </Button>
          </div>
        </div>

        {/* ── 2. Alerts Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
          <div>
            <h3 className="text-[18px] font-bold text-[#132649]">Machine Status Thresholds</h3>
            <p className="text-[13px] text-[#666D80] mt-1">Configure exactly when the MRI engine should flag an asset as 'Leaking' or 'Warning'.</p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[15px] font-bold text-[#132649]">Leak Loss Threshold</h4>
              <p className="text-[13px] text-[#666D80] mt-1">If air/gas leak loss exceeds this amount, the asset instantly drops to 'Leaking' status.</p>
            </div>
            <div className="flex items-center gap-4">
              <input type="number" defaultValue={10} className="w-24 h-12 text-center bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-bold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
              <span className="text-[14px] text-[#666D80] font-medium w-24">kWh / hour</span>
            </div>
          </div>

          <div className="h-px bg-[#E4E7EE] w-full"></div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[15px] font-bold text-[#132649]">Critical SEC Warning</h4>
              <p className="text-[13px] text-[#666D80] mt-1">If energy consumption spikes this percentage above baseline, flag the asset as 'Warning'.</p>
            </div>
            <div className="flex items-center gap-4">
              <input type="number" defaultValue={15} className="w-24 h-12 text-center bg-gray-50 border border-[#E4E7EE] rounded-xl text-[15px] font-bold text-[#132649] outline-none focus:border-[#2D71F7] transition-all" />
              <span className="text-[14px] text-[#666D80] font-medium w-24">% over limit</span>
            </div>
          </div>

          <div className="h-px bg-[#E4E7EE] w-full"></div>
          
          <div>
            <h4 className="text-[15px] font-bold text-[#132649] mb-4">Notification Routing</h4>
            <div className="flex flex-col gap-4">
              <label className="flex items-center gap-4 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                <span className="text-[14px] text-[#132649] font-medium">In-app UI alerts</span>
              </label>
              <label className="flex items-center gap-4 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                <span className="text-[14px] text-[#132649] font-medium">Dispatch Email Summaries for Critical Faults</span>
              </label>
              <label className="flex items-center gap-4 cursor-pointer">
                <input type="checkbox" className="w-5 h-5 rounded text-[#2D71F7] border-[#E4E7EE]" />
                <span className="text-[14px] text-[#132649] font-medium">Dispatch SMS to On-site Engineers</span>
              </label>
            </div>
          </div>
          
          <div className="pt-2 flex justify-end">
            <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-12 px-8 text-[14px] font-bold shadow-sm gap-2 transition-all">
              <Save className="w-4 h-4" /> Update Thresholds
            </Button>
          </div>
        </div>

        {/* ── 3. Integrations Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[18px] font-bold text-[#132649]">IoT Hardware Connectors</h3>
              <p className="text-[13px] text-[#666D80] mt-1">Manage ingress endpoints syncing SCADA and Smart Meter data into GreenArc.</p>
            </div>
            <Button className="bg-white border-2 border-[#E4E7EE] hover:bg-gray-50 text-[#132649] rounded-xl h-11 px-6 text-[14px] font-bold shadow-sm transition-all">
              + Add Connection
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {[
              { name: 'Siemens SCADA v8', type: 'Modbus TCP', status: 'Online', lastSync: 'Just now', icon: Server },
              { name: 'Schneider Smart Meter', type: 'OPC-UA', status: 'Online', lastSync: '2 min ago', icon: Cable },
              { name: 'Legacy Pump Sensors', type: 'MQTT', status: 'Offline', lastSync: '4 hours ago', icon: AlertCircle },
            ].map((conn, i) => (
              <div key={i} className="bg-white border border-[#E4E7EE] rounded-2xl p-6 shadow-sm flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#E4E7EE] flex items-center justify-center shadow-sm">
                    <conn.icon className="w-6 h-6 text-[#132649]" />
                  </div>
                  <span className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold border uppercase tracking-wider",
                    conn.status === 'Online' ? "bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/20" : "bg-red-50 text-red-600 border-red-200"
                  )}>
                    <span className={cn("w-2 h-2 rounded-full", conn.status === 'Online' ? "bg-[#146E3C]" : "bg-red-500")} />
                    {conn.status}
                  </span>
                </div>
                <div>
                  <h4 className="text-[16px] font-bold text-[#132649]">{conn.name}</h4>
                  <p className="text-[13px] text-[#666D80] mt-1 font-medium">Protocol: {conn.type}</p>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-[#E4E7EE]/60 mt-auto">
                  <span className="text-[12px] text-[#666D80] font-medium">Last Sync: {conn.lastSync}</span>
                  <button className="text-[#2D71F7] hover:text-blue-700 text-[13px] font-bold">Configure →</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 4. RBAC Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm p-8 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[18px] font-bold text-[#132649]">Role-Based Access Control (RBAC)</h3>
              <p className="text-[13px] text-[#666D80] mt-1">Govern which team members can modify configurations versus who has view-only access.</p>
            </div>
            <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-11 px-6 text-[14px] font-bold shadow-sm transition-all">
              Invite Member
            </Button>
          </div>

          <div className="rounded-2xl border border-[#E4E7EE] overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#F9FAFB] border-b border-[#E4E7EE]">
                <tr>
                  <th className="py-4 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">User</th>
                  <th className="py-4 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">Role</th>
                  <th className="py-4 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Arjun Mehta', email: 'arjun@greenarc.com', role: 'Plant Manager', status: 'Active' },
                  { name: 'Sarah Connor', email: 'sarah@greenarc.com', role: 'Sustainability Officer', status: 'Active' },
                  { name: 'Vikram Singh', email: 'vikram@greenarc.com', role: 'Maintenance Engineer', status: 'Pending' },
                ].map((u, i) => (
                  <tr key={i} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <p className="text-[14px] font-bold text-[#132649]">{u.name}</p>
                      <p className="text-[12px] font-medium text-[#666D80] mt-1">{u.email}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex px-3 py-1.5 bg-gray-100 text-[#132649] text-[12px] font-bold rounded-lg border border-[#E4E7EE]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={cn(
                        "text-[13px] font-bold",
                        u.status === 'Active' ? "text-green-600" : "text-amber-600"
                      )}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button className="text-[#666D80] hover:text-[#132649] text-[13px] font-bold">Edit User</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
