import { useState, useEffect } from 'react';
import API from '../api/axios';
import {
  Clock, Video, Camera, Search, Filter, ChevronLeft, ChevronRight,
  Eye, AlertTriangle, Image, Wifi, Wrench, Play
} from 'lucide-react';

const eventIcons = {
  motion: Eye, recording: Video, alert: AlertTriangle, snapshot: Image, connection: Wifi, maintenance: Wrench,
};

const eventColors = {
  motion: 'bg-blue-500/20 text-blue-400',
  recording: 'bg-emerald-500/20 text-emerald-400',
  alert: 'bg-red-500/20 text-red-400',
  snapshot: 'bg-purple-500/20 text-purple-400',
  connection: 'bg-cyan-500/20 text-cyan-400',
  maintenance: 'bg-amber-500/20 text-amber-400',
};

export default function History() {
  const [history, setHistory] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterCamera, setFilterCamera] = useState('');
  const [filterEvent, setFilterEvent] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchHistory = () => {
    const params = new URLSearchParams({ page, limit: 15 });
    if (filterCamera) params.set('camera', filterCamera);
    if (filterEvent) params.set('event', filterEvent);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    API.get(`/history?${params}`).then(({ data }) => {
      setHistory(data.history);
      setTotalPages(data.pages);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    API.get('/cameras').then(({ data }) => setCameras(data)).catch(() => {});
  }, []);

  useEffect(() => { fetchHistory(); }, [page, filterCamera, filterEvent, startDate, endDate]);

  const formatDuration = (seconds) => {
    if (!seconds) return '—';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Recording History</h1>
        <p className="text-dark-400 mt-1">Browse and search through camera event history</p>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <Filter className="w-4 h-4 text-dark-400" />
          <select value={filterCamera} onChange={(e) => { setFilterCamera(e.target.value); setPage(1); }} className="input-field w-auto text-sm py-2">
            <option value="">All Cameras</option>
            {cameras.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={filterEvent} onChange={(e) => { setFilterEvent(e.target.value); setPage(1); }} className="input-field w-auto text-sm py-2">
            <option value="">All Events</option>
            {['motion', 'recording', 'alert', 'snapshot', 'connection', 'maintenance'].map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} className="input-field w-auto text-sm py-2" />
          <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} className="input-field w-auto text-sm py-2" />
          {(filterCamera || filterEvent || startDate || endDate) && (
            <button onClick={() => { setFilterCamera(''); setFilterEvent(''); setStartDate(''); setEndDate(''); setPage(1); }} className="btn-ghost text-sm">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {history.map((entry) => {
          const Icon = eventIcons[entry.event] || Clock;
          return (
            <div key={entry._id} className="glass-card-hover p-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${eventColors[entry.event]}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium">{entry.description}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-dark-400">
                  <span className="flex items-center gap-1"><Camera className="w-3 h-3" />{entry.camera?.name}</span>
                  <span>{entry.camera?.location}</span>
                  {entry.user?.name && <span>by {entry.user.name}</span>}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm text-dark-300">{formatDuration(entry.duration)}</p>
                <p className="text-xs text-dark-500">{new Date(entry.createdAt).toLocaleString()}</p>
              </div>
              <button className="p-2 rounded-lg text-dark-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors flex-shrink-0">
                <Play className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {history.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Clock className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">No history entries found</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost border border-dark-600/50 disabled:opacity-30">
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i + 1} onClick={() => setPage(i + 1)} className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
              page === i + 1 ? 'bg-blue-600 text-white' : 'text-dark-400 hover:text-white hover:bg-dark-700/50'
            }`}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost border border-dark-600/50 disabled:opacity-30">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
