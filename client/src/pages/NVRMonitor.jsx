import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HardDrive, Cpu, MemoryStick, Thermometer, Database, Wifi,
  WifiOff, AlertTriangle, Server, Clock, ChevronRight, Activity,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';

const emptyNvr = { name: '', ipAddress: '', status: 'online', totalChannels: 16, activeChannels: 0, storageTotal: 4000, storageUsed: 0, cpuUsage: 0, ramUsage: 0, temperature: 30, uptime: '0d 0h', firmware: '' };

export default function NVRMonitor() {
  const { isAdmin } = useAuth();
  const [nvrs, setNvrs] = useState([]);
  const [stats, setStats] = useState({ total: 0, online: 0, totalStorage: 0, usedStorage: 0, avgCpu: 0, avgRam: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedNvr, setSelectedNvr] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingNvr, setEditingNvr] = useState(null);
  const [form, setForm] = useState(emptyNvr);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchData = useCallback(() => {
    Promise.all([
      API.get('/nvr'),
      API.get('/nvr/stats/overview'),
    ]).then(([nvrRes, statsRes]) => {
      setNvrs(nvrRes.data);
      setStats(statsRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNvr) {
        await API.put(`/nvr/${editingNvr._id}`, form);
        toast.success('NVR updated');
      } else {
        await API.post('/nvr', form);
        toast.success('NVR added');
      }
      setShowModal(false);
      setEditingNvr(null);
      setForm(emptyNvr);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (nvr) => {
    setEditingNvr(nvr);
    setForm({
      name: nvr.name, ipAddress: nvr.ipAddress, status: nvr.status,
      totalChannels: nvr.totalChannels, activeChannels: nvr.activeChannels,
      storageTotal: nvr.storageTotal, storageUsed: nvr.storageUsed,
      cpuUsage: nvr.cpuUsage, ramUsage: nvr.ramUsage,
      temperature: nvr.temperature, uptime: nvr.uptime, firmware: nvr.firmware || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/nvr/${id}`);
      toast.success('NVR deleted');
      setDeleteConfirm(null);
      fetchData();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const statusColor = { online: 'text-emerald-400', offline: 'text-red-400', warning: 'text-amber-400' };
  const statusBg = { online: 'bg-emerald-500/20', offline: 'bg-red-500/20', warning: 'bg-amber-500/20' };

  const getUsageColor = (val) => {
    if (val >= 80) return 'from-red-500 to-red-400';
    if (val >= 60) return 'from-amber-500 to-amber-400';
    return 'from-emerald-500 to-emerald-400';
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">NVR Monitoring</h1>
          <p className="text-dark-400 mt-1">Monitor Network Video Recorder status and performance</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setForm(emptyNvr); setEditingNvr(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add NVR
          </button>
        )}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total NVRs', value: stats.total, icon: Server, color: 'from-blue-600 to-blue-400' },
          { label: 'Online', value: stats.online, icon: Wifi, color: 'from-emerald-600 to-emerald-400' },
          { label: 'Avg CPU', value: `${stats.avgCpu}%`, icon: Cpu, color: 'from-purple-600 to-purple-400' },
          { label: 'Avg RAM', value: `${stats.avgRam}%`, icon: MemoryStick, color: 'from-amber-600 to-amber-400' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-4">
            <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-dark-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* NVR Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {nvrs.map((nvr) => (
          <div key={nvr._id} className="glass-card-hover p-6 cursor-pointer" onClick={() => setSelectedNvr(selectedNvr?._id === nvr._id ? null : nvr)}>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 ${statusBg[nvr.status]} rounded-xl flex items-center justify-center`}>
                  <HardDrive className={`w-6 h-6 ${statusColor[nvr.status]}`} />
                </div>
                <div>
                  <h3 className="text-white font-semibold">{nvr.name}</h3>
                  <p className="text-xs text-dark-400 font-mono">{nvr.ipAddress}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusBg[nvr.status]} ${statusColor[nvr.status]}`}>
                {nvr.status}
              </span>
            </div>

            {/* Gauges */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-400 flex items-center gap-1"><Cpu className="w-3 h-3" /> CPU</span>
                  <span className={`font-medium ${nvr.cpuUsage >= 80 ? 'text-red-400' : 'text-white'}`}>{nvr.cpuUsage}%</span>
                </div>
                <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${getUsageColor(nvr.cpuUsage)} rounded-full transition-all`} style={{ width: `${nvr.cpuUsage}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-400 flex items-center gap-1"><MemoryStick className="w-3 h-3" /> RAM</span>
                  <span className={`font-medium ${nvr.ramUsage >= 80 ? 'text-red-400' : 'text-white'}`}>{nvr.ramUsage}%</span>
                </div>
                <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${getUsageColor(nvr.ramUsage)} rounded-full transition-all`} style={{ width: `${nvr.ramUsage}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-400 flex items-center gap-1"><Database className="w-3 h-3" /> Storage</span>
                  <span className="font-medium text-white">{nvr.storageUsed}/{nvr.storageTotal} GB</span>
                </div>
                <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${getUsageColor((nvr.storageUsed / nvr.storageTotal) * 100)} rounded-full transition-all`} style={{ width: `${(nvr.storageUsed / nvr.storageTotal) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Extra Info */}
            <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-dark-700/50 text-center">
              <div>
                <p className="text-lg font-bold text-white">{nvr.activeChannels}/{nvr.totalChannels}</p>
                <p className="text-xs text-dark-400">Channels</p>
              </div>
              <div>
                <p className="text-lg font-bold text-white flex items-center justify-center gap-1">
                  <Thermometer className="w-4 h-4 text-dark-400" />{nvr.temperature}°C
                </p>
                <p className="text-xs text-dark-400">Temp</p>
              </div>
              <div>
                <p className="text-sm font-bold text-white">{nvr.uptime}</p>
                <p className="text-xs text-dark-400">Uptime</p>
              </div>
            </div>

            {selectedNvr?._id === nvr._id && (
              <div className="mt-4 pt-4 border-t border-dark-700/50 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-dark-400">Firmware</span><span className="text-white">{nvr.firmware}</span></div>
                <div className="flex justify-between text-sm"><span className="text-dark-400">Last Checked</span><span className="text-white">{new Date(nvr.lastChecked).toLocaleString()}</span></div>
                {isAdmin && (
                  <div className="flex items-center gap-2 pt-3">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(nvr); }} className="btn-ghost text-sm border border-dark-600/50 flex items-center gap-1 flex-1 justify-center">
                      <Edit3 className="w-4 h-4" /> Edit
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(nvr._id); }} className="btn-ghost text-sm border border-red-600/50 text-red-400 flex items-center gap-1 flex-1 justify-center hover:bg-red-500/10">
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-lg glass-card p-6 my-auto max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">{editingNvr ? 'Edit NVR' : 'Add New NVR'}</h2>
              <button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">IP Address</label>
                  <input value={form.ipAddress} onChange={(e) => setForm({ ...form, ipAddress: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="warning">Warning</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Firmware</label>
                  <input value={form.firmware} onChange={(e) => setForm({ ...form, firmware: e.target.value })} className="input-field" placeholder="v4.2.1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Total Channels</label>
                  <input type="number" value={form.totalChannels} onChange={(e) => setForm({ ...form, totalChannels: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Active Channels</label>
                  <input type="number" value={form.activeChannels} onChange={(e) => setForm({ ...form, activeChannels: Number(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Total Storage (GB)</label>
                  <input type="number" value={form.storageTotal} onChange={(e) => setForm({ ...form, storageTotal: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Used Storage (GB)</label>
                  <input type="number" value={form.storageUsed} onChange={(e) => setForm({ ...form, storageUsed: Number(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1 border border-dark-600/50 text-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" />
                  {editingNvr ? 'Update' : 'Add NVR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="glass-card p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-2">Delete NVR</h3>
            <p className="text-dark-400 mb-6">Are you sure you want to delete this NVR? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-ghost flex-1 border border-dark-600/50 text-center">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger flex-1 flex items-center justify-center gap-2">
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
