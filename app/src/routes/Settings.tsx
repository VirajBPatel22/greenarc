import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  AlertCircle, Server, Cable, CheckCircle2, Loader2, Plus, Edit2, Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  // --- States for Interactivity ---
  const [configState, setConfigState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [alertsState, setAlertsState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const [connectors, setConnectors] = useState([
    { id: 1, name: 'Siemens SCADA v8', type: 'Modbus TCP', status: 'Online', lastSync: 'Just now', icon: Server },
    { id: 2, name: 'Schneider Smart Meter', type: 'OPC-UA', status: 'Online', lastSync: '2 min ago', icon: Cable },
    { id: 3, name: 'Legacy Pump Sensors', type: 'MQTT', status: 'Offline', lastSync: '4 hours ago', icon: AlertCircle },
  ]);

  const [users, setUsers] = useState([
    { id: 1, name: 'Arjun Mehta', email: 'arjun@greenarc.com', role: 'Plant Manager', status: 'Active' },
    { id: 2, name: 'Sarah Connor', email: 'sarah@greenarc.com', role: 'Sustainability Officer', status: 'Active' },
    { id: 3, name: 'Vikram Singh', email: 'vikram@greenarc.com', role: 'Maintenance Engineer', status: 'Pending' },
  ]);
  
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({ name: '', role: '', status: '' });

  const [notifications, setNotifications] = useState({
    inApp: true,
    email: true,
    sms: false
  });

  // --- Handlers ---
  const handleSaveConfig = () => {
    setConfigState('saving');
    setTimeout(() => {
      setConfigState('saved');
      setTimeout(() => setConfigState('idle'), 2000);
    }, 800);
  };

  const handleSaveAlerts = () => {
    setAlertsState('saving');
    setTimeout(() => {
      setAlertsState('saved');
      setTimeout(() => setAlertsState('idle'), 2000);
    }, 800);
  };

  const handleAddConnector = () => {
    const newId = connectors.length + 1;
    setConnectors([
      { id: newId, name: `New Edge Gateway ${newId}`, type: 'REST API', status: 'Online', lastSync: 'Just now', icon: Server },
      ...connectors
    ]);
  };

  const handleRemoveConnector = (id: number) => {
    setConnectors(connectors.filter(c => c.id !== id));
  };

  const handleInviteUser = () => {
    const newId = users.length + 1;
    setUsers([
      ...users,
      { id: newId, name: 'New Engineer', email: `engineer${newId}@greenarc.com`, role: 'Viewer', status: 'Pending' }
    ]);
  };

  const handleRemoveUser = (id: number) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const startEditing = (u: any) => {
    setEditingUserId(u.id);
    setEditFormData({ name: u.name, role: u.role, status: u.status });
  };

  const saveEdit = (id: number) => {
    setUsers(users.map(u => u.id === id ? { ...u, name: editFormData.name, role: editFormData.role, status: editFormData.status } : u));
    setEditingUserId(null);
  };

  // --- Custom Toggle Switch ---
  const Toggle = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={cn(
        "w-11 h-6 rounded-full flex items-center transition-colors px-1",
        checked ? "bg-[#2D71F7]" : "bg-gray-200"
      )}
    >
      <div className={cn(
        "w-4 h-4 rounded-full bg-white shadow-sm transition-transform",
        checked ? "translate-x-5" : "translate-x-0"
      )} />
    </button>
  );

  return (
    <DashboardLayout title="Settings">
      <div className="flex flex-col gap-8 pb-16 animate-in fade-in duration-200 w-full max-w-[1000px] mx-auto pt-6">
        
        {/* Page Header */}
        <div className="mb-2">
          <h1 className="text-[22px] font-bold text-[#132649] tracking-tight">Platform Settings</h1>
          <p className="text-[14px] text-[#666D80] mt-1">Manage configurations, alerts, hardware connections, and team access.</p>
        </div>

        {/* ── 1. Configuration Section (List Layout) ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-[#E4E7EE] bg-[#F9FAFB]/50">
            <h3 className="text-[16px] font-bold text-[#132649]">Environmental & Financial Baselines</h3>
            <p className="text-[13px] text-[#666D80] mt-1">These values drive the calculations for carbon footprint algorithms.</p>
          </div>
          
          <div className="px-6 flex flex-col">
            <div className="flex items-center justify-between py-6 border-b border-[#E4E7EE]">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Grid Emission Factor (kgCO₂/kWh)</h4>
                <p className="text-[13px] text-[#666D80] mt-1">Determines how electricity consumption translates into Scope 2 carbon emissions.</p>
              </div>
              <input type="number" defaultValue={0.71} step={0.01} className="h-10 w-32 px-3 text-right bg-white border border-[#E4E7EE] rounded-lg text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all shadow-sm" />
            </div>

            <div className="flex items-center justify-between py-6 border-b border-[#E4E7EE]">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Internal Carbon Price (₹/tCO₂e)</h4>
                <p className="text-[13px] text-[#666D80] mt-1">The projected cost per ton of carbon. Used to calculate the 'At Risk' penalty.</p>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666D80] text-[14px] font-medium">₹</span>
                <input type="number" defaultValue={2500} className="h-10 w-32 pl-7 pr-3 text-right bg-white border border-[#E4E7EE] rounded-lg text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all shadow-sm" />
              </div>
            </div>

            <div className="flex items-center justify-between py-6 border-b border-[#E4E7EE]">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Target SEC Baseline (kWh/t)</h4>
                <p className="text-[13px] text-[#666D80] mt-1">The ideal specific energy consumption benchmark for this manufacturing unit.</p>
              </div>
              <input type="number" defaultValue={45.0} className="h-10 w-32 px-3 text-right bg-white border border-[#E4E7EE] rounded-lg text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all shadow-sm" />
            </div>

            <div className="flex items-center justify-between py-6">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Default Compliance Standard</h4>
                <p className="text-[13px] text-[#666D80] mt-1">The default framework used when exporting compliance PDFs and logs.</p>
              </div>
              <select className="h-10 w-48 px-3 bg-white border border-[#E4E7EE] rounded-lg text-[13px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all cursor-pointer shadow-sm">
                <option>BRSR Core (India)</option>
                <option>GHG Protocol</option>
                <option>ISO 50001</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t border-[#E4E7EE] flex justify-end">
            <Button 
              onClick={handleSaveConfig}
              disabled={configState !== 'idle'}
              className={cn(
                "rounded-lg h-10 px-6 text-[13px] font-bold shadow-sm transition-all gap-2",
                configState === 'saved' ? "bg-green-600 hover:bg-green-700 text-white" : "bg-[#132649] hover:bg-[#0B1730] text-white"
              )}
            >
              {configState === 'saving' && <Loader2 className="w-4 h-4 animate-spin" />}
              {configState === 'saved' && <CheckCircle2 className="w-4 h-4" />}
              {configState === 'idle' && 'Save Configuration'}
              {configState === 'saving' && 'Saving...'}
              {configState === 'saved' && 'Saved!'}
            </Button>
          </div>
        </div>

        {/* ── 2. Alerts Section (List Layout) ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-[#E4E7EE] bg-[#F9FAFB]/50">
            <h3 className="text-[16px] font-bold text-[#132649]">Machine Status Thresholds</h3>
            <p className="text-[13px] text-[#666D80] mt-1">Configure exactly when the MRI engine should flag an asset as 'Leaking' or 'Warning'.</p>
          </div>

          <div className="px-6 flex flex-col">
            <div className="flex items-center justify-between py-6 border-b border-[#E4E7EE]">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Leak Loss Threshold (kWh/hr)</h4>
                <p className="text-[13px] text-[#666D80] mt-1">If air/gas leak loss exceeds this amount, the asset drops to 'Leaking' status.</p>
              </div>
              <input type="number" defaultValue={10} className="h-10 w-24 px-3 text-center bg-white border border-[#E4E7EE] rounded-lg text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all shadow-sm" />
            </div>

            <div className="flex items-center justify-between py-6 border-b border-[#E4E7EE]">
              <div className="max-w-[60%]">
                <h4 className="text-[14px] font-bold text-[#132649]">Critical SEC Warning (%)</h4>
                <p className="text-[13px] text-[#666D80] mt-1">If energy consumption spikes this percentage above baseline, flag as 'Warning'.</p>
              </div>
              <input type="number" defaultValue={15} className="h-10 w-24 px-3 text-center bg-white border border-[#E4E7EE] rounded-lg text-[14px] font-semibold text-[#132649] outline-none focus:border-[#2D71F7] transition-all shadow-sm" />
            </div>

            <div className="py-6">
              <h4 className="text-[14px] font-bold text-[#132649] mb-4">Notification Routing</h4>
              <div className="flex flex-col gap-0 border border-[#E4E7EE] rounded-xl overflow-hidden bg-white shadow-sm">
                
                <div className="flex items-center justify-between p-4 border-b border-[#E4E7EE]">
                  <div>
                    <p className="text-[13px] font-semibold text-[#132649]">In-app UI alerts</p>
                    <p className="text-[12px] text-[#666D80] mt-0.5">Show notifications in the top bell icon.</p>
                  </div>
                  <Toggle checked={notifications.inApp} onChange={() => setNotifications(p => ({...p, inApp: !p.inApp}))} />
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#E4E7EE]">
                  <div>
                    <p className="text-[13px] font-semibold text-[#132649]">Email Summaries</p>
                    <p className="text-[12px] text-[#666D80] mt-0.5">Dispatch emails for Critical Faults.</p>
                  </div>
                  <Toggle checked={notifications.email} onChange={() => setNotifications(p => ({...p, email: !p.email}))} />
                </div>

                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-[13px] font-semibold text-[#132649]">SMS Dispatch</p>
                    <p className="text-[12px] text-[#666D80] mt-0.5">Send texts to On-site Engineers for immediate action.</p>
                  </div>
                  <Toggle checked={notifications.sms} onChange={() => setNotifications(p => ({...p, sms: !p.sms}))} />
                </div>

              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 border-t border-[#E4E7EE] flex justify-end">
            <Button 
              onClick={handleSaveAlerts}
              disabled={alertsState !== 'idle'}
              className={cn(
                "rounded-lg h-10 px-6 text-[13px] font-bold shadow-sm transition-all gap-2",
                alertsState === 'saved' ? "bg-green-600 hover:bg-green-700 text-white" : "bg-[#132649] hover:bg-[#0B1730] text-white"
              )}
            >
              {alertsState === 'saving' && <Loader2 className="w-4 h-4 animate-spin" />}
              {alertsState === 'saved' && <CheckCircle2 className="w-4 h-4" />}
              {alertsState === 'idle' && 'Update Thresholds'}
              {alertsState === 'saving' && 'Updating...'}
              {alertsState === 'saved' && 'Updated!'}
            </Button>
          </div>
        </div>

        {/* ── 3. Integrations Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-[#E4E7EE] bg-[#F9FAFB]/50 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-bold text-[#132649]">IoT Hardware Connectors</h3>
              <p className="text-[13px] text-[#666D80] mt-1">Manage ingress endpoints syncing data into GreenArc.</p>
            </div>
            <Button 
              onClick={handleAddConnector}
              className="bg-white border border-[#E4E7EE] hover:bg-gray-50 text-[#132649] rounded-lg h-9 px-4 text-[12px] font-bold shadow-sm transition-all gap-2"
            >
              <Plus className="w-4 h-4" /> Add Connection
            </Button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {connectors.map((conn) => (
                <div key={conn.id} className="bg-white border border-[#E4E7EE] rounded-xl p-5 shadow-sm flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-50 border border-[#E4E7EE] flex items-center justify-center shadow-sm">
                        <conn.icon className="w-5 h-5 text-[#132649]" />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#132649] leading-tight">{conn.name}</h4>
                        <p className="text-[12px] text-[#666D80] mt-0.5 font-medium">{conn.type}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveConnector(conn.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center pt-3 border-t border-[#E4E7EE]/60 mt-auto">
                    <span className="text-[11px] text-[#666D80] font-medium">Last Sync: {conn.lastSync}</span>
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border uppercase tracking-wider",
                      conn.status === 'Online' ? "bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/20" : "bg-red-50 text-red-600 border-red-200"
                    )}>
                      <span className={cn("w-1.5 h-1.5 rounded-full", conn.status === 'Online' ? "bg-[#146E3C]" : "bg-red-500")} />
                      {conn.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {connectors.length === 0 && (
              <div className="text-center py-10 border-2 border-dashed border-[#E4E7EE] rounded-xl">
                <p className="text-[13px] text-[#666D80] font-medium">No connectors added. Click "Add Connection" to start.</p>
              </div>
            )}
          </div>
        </div>

        {/* ── 4. RBAC Section ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-[#E4E7EE] bg-[#F9FAFB]/50 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-bold text-[#132649]">Role-Based Access Control (RBAC)</h3>
              <p className="text-[13px] text-[#666D80] mt-1">Govern which team members can modify configurations.</p>
            </div>
            <Button 
              onClick={handleInviteUser}
              className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-lg h-9 px-4 text-[12px] font-bold shadow-sm transition-all gap-2"
            >
              <Plus className="w-4 h-4" /> Invite Member
            </Button>
          </div>

          <div>
            <table className="w-full text-left">
              <thead className="bg-white border-b border-[#E4E7EE]">
                <tr>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">User</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">Role</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider">Status</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#666D80] uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-gray-50/50 transition-colors animate-in fade-in">
                    <td className="py-3 px-6">
                      {editingUserId === u.id ? (
                        <input 
                          type="text" 
                          value={editFormData.name}
                          onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                          className="h-8 px-2 text-[13px] font-bold text-[#132649] border border-[#2D71F7] rounded w-full outline-none bg-blue-50/50"
                        />
                      ) : (
                        <>
                          <p className="text-[13px] font-bold text-[#132649]">{u.name}</p>
                          <p className="text-[12px] font-medium text-[#666D80] mt-0.5">{u.email}</p>
                        </>
                      )}
                    </td>
                    <td className="py-3 px-6">
                      {editingUserId === u.id ? (
                        <select 
                          value={editFormData.role}
                          onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                          className="h-8 px-2 text-[12px] font-bold text-[#132649] border border-[#2D71F7] rounded w-full outline-none bg-blue-50/50"
                        >
                          <option>Plant Manager</option>
                          <option>Sustainability Officer</option>
                          <option>Maintenance Engineer</option>
                          <option>Viewer</option>
                        </select>
                      ) : (
                        <span className="inline-flex px-2 py-1 bg-gray-100 text-[#132649] text-[11px] font-bold rounded border border-[#E4E7EE]">
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-6">
                      {editingUserId === u.id ? (
                        <select 
                          value={editFormData.status}
                          onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                          className="h-8 px-2 text-[12px] font-bold text-[#132649] border border-[#2D71F7] rounded w-full outline-none bg-blue-50/50"
                        >
                          <option>Active</option>
                          <option>Pending</option>
                        </select>
                      ) : (
                        <span className={cn(
                          "text-[12px] font-bold",
                          u.status === 'Active' ? "text-green-600" : "text-amber-600"
                        )}>
                          {u.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        {editingUserId === u.id ? (
                          <button 
                            onClick={() => saveEdit(u.id)}
                            className="text-white bg-[#2D71F7] hover:bg-blue-600 rounded p-1 transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => startEditing(u)}
                            className="text-[#666D80] hover:text-[#132649] transition-colors p-1"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleRemoveUser(u.id)}
                          className="text-[#666D80] hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-[13px] text-[#666D80] font-medium">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── 5. Activity & Notification History ── */}
        <div className="bg-white rounded-3xl border border-[#E4E7EE] shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-[#E4E7EE] bg-[#F9FAFB]/50 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-bold text-[#132649]">Activity & Notification History</h3>
              <p className="text-[13px] text-[#666D80] mt-1">Audit log of all system alerts, machine status changes, and team activities.</p>
            </div>
            <Button className="bg-white border border-[#E4E7EE] hover:bg-gray-50 text-[#132649] rounded-lg h-9 px-4 text-[12px] font-bold shadow-sm transition-all">
              Export Log (CSV)
            </Button>
          </div>

          <div className="divide-y divide-[#E4E7EE]/60">
            {[
              {
                kind: 'alert',
                actor: { name: 'Compressor C-4', initials: 'C4' },
                workspace: 'Pneumatic System',
                summary: 'Air Leak Detected: Asset is losing >10 kWh/hr. Flagged as Leaking.',
                timestamp: '10 min ago',
                colorClass: 'bg-red-50 text-red-600 border-red-200',
                label: 'Critical'
              },
              {
                kind: 'offline',
                actor: { name: 'Legacy Pump', initials: 'LP' },
                workspace: 'Water Intake',
                summary: 'MQTT connection lost for 4 hours. No live data incoming.',
                timestamp: '4 hours ago',
                colorClass: 'bg-amber-50 text-amber-600 border-amber-200',
                label: 'Offline'
              },
              {
                kind: 'insight',
                actor: { name: 'Circular Advisor', initials: 'AI', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Insight&backgroundColor=2D71F7' },
                workspace: 'Optimization Engine',
                summary: 'Replacing Valve B seals could lower scope 2 emissions by 2.4%.',
                timestamp: '1 day ago',
                colorClass: 'bg-blue-50 text-[#2D71F7] border-blue-200',
                label: 'Advisor'
              },
              {
                kind: 'invite',
                actor: { name: 'Sarah Connor', initials: 'SC', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=Sarah&backgroundColor=e3f7f2' },
                workspace: 'Team Management',
                summary: 'Accepted your invitation to join as Sustainability Officer.',
                timestamp: '2 days ago',
                colorClass: 'bg-gray-100 text-[#132649] border-[#E4E7EE]',
                label: 'Invite'
              },
              {
                kind: 'report',
                actor: { name: 'System Auto-Gen', initials: 'SYS' },
                workspace: 'Compliance',
                summary: 'Monthly BRSR Core compliance PDF is ready for download.',
                timestamp: '2 days ago',
                colorClass: 'bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/30',
                label: 'Report'
              },
              {
                kind: 'comment',
                actor: { name: 'Vikram Singh', initials: 'VS' },
                workspace: 'Action Plan',
                summary: '"I have ordered the replacement seals for Valve B. Arriving tomorrow."',
                timestamp: '3 days ago',
                colorClass: 'bg-gray-100 text-[#132649] border-[#E4E7EE]',
                label: 'Comment'
              },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4 p-5 hover:bg-gray-50/50 transition-colors">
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
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[#132649] text-[14px] font-bold">
                        {item.actor.name}
                      </span>
                      <span className={cn('px-1.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border', item.colorClass)}>
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[#666D80] text-[12px] font-medium shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-[#666D80] mt-0.5 text-[11px] font-bold uppercase tracking-wider">
                    {item.workspace}
                  </p>
                  <p className="text-[#132649] mt-1.5 text-[13px] font-medium leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
