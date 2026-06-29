import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  Plus, Edit3, Trash2, Camera, MapPin, Wifi, X, Save, Search, Filter
} from 'lucide-react';

const emptyCamera = { name: '', location: '', ipAddress: '', port: 554, type: 'dome', resolution: '1080p', status: 'online', recording: true, zone: 'Zone A', streamUrl: '', brand: '', model: '', macAddress: '', firmware: '', codec: 'H.264', fps: 30, nightVision: false, motionDetection: true, audioEnabled: false, ptzSupport: false, storageType: 'nvr', notes: '' };

export default function CameraManagement() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCamera, setEditingCamera] = useState(null);
  const [form, setForm] = useState(emptyCamera);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchCameras = () => {
    API.get('/cameras').then(({ data }) => { setCameras(data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchCameras(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCamera) {
        await API.put(`/cameras/${editingCamera._id}`, form);
        toast.success('Camera updated');
      } else {
        await API.post('/cameras', form);
        toast.success('Camera added');
      }
      setShowModal(false);
      setEditingCamera(null);
      setForm(emptyCamera);
      fetchCameras();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (camera) => {
    setEditingCamera(camera);
    setForm({
      name: camera.name, location: camera.location, ipAddress: camera.ipAddress,
      port: camera.port, type: camera.type, resolution: camera.resolution,
      status: camera.status, recording: camera.recording, zone: camera.zone,
      streamUrl: camera.streamUrl || '', brand: camera.brand || '', model: camera.model || '',
      macAddress: camera.macAddress || '', firmware: camera.firmware || '',
      codec: camera.codec || 'H.264', fps: camera.fps || 30,
      nightVision: camera.nightVision || false, motionDetection: camera.motionDetection !== false,
      audioEnabled: camera.audioEnabled || false, ptzSupport: camera.ptzSupport || false,
      storageType: camera.storageType || 'nvr', notes: camera.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/cameras/${id}`);
      toast.success('Camera deleted');
      setDeleteConfirm(null);
      fetchCameras();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const filtered = cameras.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.location.toLowerCase().includes(search.toLowerCase()) ||
    c.ipAddress.includes(search)
  );

  const statusBadge = (status) => {
    const map = { online: 'badge-online', offline: 'badge-offline', maintenance: 'badge-maintenance' };
    return map[status] || 'badge-offline';
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Camera Management</h1>
          <p className="text-dark-400 mt-1">Add, edit, or remove cameras from the system</p>
        </div>
        <button onClick={() => { setForm(emptyCamera); setEditingCamera(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Camera
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cameras..." className="input-field pl-10" />
      </div>

      {/* Camera Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700/50">
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Camera</th>
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Location</th>
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">IP Address</th>
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Type</th>
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Recording</th>
                <th className="text-right text-xs font-medium text-dark-400 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((camera) => (
                <tr key={camera._id} className="border-b border-dark-700/30 hover:bg-dark-700/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-dark-600/50 rounded-xl flex items-center justify-center">
                        <Camera className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{camera.name}</p>
                        <p className="text-xs text-dark-400">{camera.zone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-dark-300">{camera.location}</td>
                  <td className="px-6 py-4 text-sm text-dark-300 font-mono">{camera.ipAddress}:{camera.port}</td>
                  <td className="px-6 py-4 text-sm text-dark-300 capitalize">{camera.type}</td>
                  <td className="px-6 py-4"><span className={statusBadge(camera.status)}>{camera.status}</span></td>
                  <td className="px-6 py-4">
                    <span className={`text-sm ${camera.recording ? 'text-emerald-400' : 'text-dark-500'}`}>
                      {camera.recording ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(camera)} className="p-2 rounded-lg text-dark-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(camera._id)} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-lg glass-card p-6 my-auto max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">{editingCamera ? 'Edit Camera' : 'Add New Camera'}</h2>
              <button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">IP Address</label>
                  <input value={form.ipAddress} onChange={(e) => setForm({ ...form, ipAddress: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Port</label>
                  <input type="number" value={form.port} onChange={(e) => setForm({ ...form, port: Number(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                    {['indoor', 'outdoor', 'ptz', 'dome', 'bullet'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Resolution</label>
                  <select value={form.resolution} onChange={(e) => setForm({ ...form, resolution: e.target.value })} className="input-field">
                    {['720p', '1080p', '2K', '4K'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    {['online', 'offline', 'maintenance'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Zone</label>
                  <input value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className="input-field" />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={form.recording} onChange={(e) => setForm({ ...form, recording: e.target.checked })} className="sr-only peer" />
                    <div className="w-11 h-6 bg-dark-600 rounded-full peer peer-checked:bg-blue-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                  </label>
                  <span className="text-sm text-dark-300">Recording</span>
                </div>
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1">Stream URL</label>
                <input value={form.streamUrl} onChange={(e) => setForm({ ...form, streamUrl: e.target.value })} className="input-field font-mono text-sm" placeholder="http://192.168.1.101:8080/video" />
              </div>

              <p className="text-xs text-dark-500 uppercase tracking-wider font-medium pt-2">Device Info</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Brand</label>
                  <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" placeholder="Hikvision" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Model</label>
                  <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field" placeholder="DS-2CD2185FWD" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">MAC Address</label>
                  <input value={form.macAddress} onChange={(e) => setForm({ ...form, macAddress: e.target.value })} className="input-field font-mono text-sm" placeholder="AA:BB:CC:11:22:33" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Firmware</label>
                  <input value={form.firmware} onChange={(e) => setForm({ ...form, firmware: e.target.value })} className="input-field" placeholder="v5.7.1" />
                </div>
              </div>

              <p className="text-xs text-dark-500 uppercase tracking-wider font-medium pt-2">Video Settings</p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Codec</label>
                  <select value={form.codec} onChange={(e) => setForm({ ...form, codec: e.target.value })} className="input-field">
                    {['H.264', 'H.265', 'MJPEG'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">FPS</label>
                  <input type="number" value={form.fps} onChange={(e) => setForm({ ...form, fps: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1">Storage</label>
                  <select value={form.storageType} onChange={(e) => setForm({ ...form, storageType: e.target.value })} className="input-field">
                    {['nvr', 'sd_card', 'cloud', 'none'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <p className="text-xs text-dark-500 uppercase tracking-wider font-medium pt-2">Features</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'nightVision', label: 'Night Vision' },
                  { key: 'motionDetection', label: 'Motion Detection' },
                  { key: 'audioEnabled', label: 'Audio' },
                  { key: 'ptzSupport', label: 'PTZ Control' },
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="sr-only peer" />
                      <div className="w-9 h-5 bg-dark-600 rounded-full peer peer-checked:bg-blue-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                    </label>
                    <span className="text-sm text-dark-300">{label}</span>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm text-dark-300 mb-1">Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field" rows={2} placeholder="Additional notes..." />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1 border border-dark-600/50 text-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" />
                  {editingCamera ? 'Update' : 'Add Camera'}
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
            <h3 className="text-lg font-semibold text-white mb-2">Delete Camera</h3>
            <p className="text-dark-400 mb-6">Are you sure you want to delete this camera? This action cannot be undone.</p>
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
