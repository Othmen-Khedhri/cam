import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  AlertTriangle, CheckCircle, Filter, Bell, Shield, Flame,
  Eye, UserX, Clock, Circle, ChevronDown
} from 'lucide-react';

const typeIcons = {
  motion: Eye, intrusion: UserX, offline: Circle, tampering: Shield, fire: Flame, loitering: Clock,
};

export default function Alerts() {
  const { isAdmin } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterResolved, setFilterResolved] = useState('');

  const fetchAlerts = () => {
    const params = new URLSearchParams();
    if (filterSeverity) params.set('severity', filterSeverity);
    if (filterType) params.set('type', filterType);
    if (filterResolved) params.set('resolved', filterResolved);
    API.get(`/alerts?${params}`).then(({ data }) => { setAlerts(data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => clearInterval(interval);
  }, [filterSeverity, filterType, filterResolved]);

  const handleResolve = async (id) => {
    try {
      await API.put(`/alerts/${id}/resolve`);
      toast.success('Alert resolved');
      fetchAlerts();
    } catch (err) {
      toast.error('Failed to resolve alert');
    }
  };

  const severityColor = {
    critical: 'bg-red-500/20 text-red-400 border-red-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  const severityDot = {
    critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-amber-500', low: 'bg-blue-500',
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alerts</h1>
          <p className="text-dark-400 mt-1">{alerts.filter(a => !a.isResolved).length} unresolved alerts</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-dark-400 text-sm">
          <Filter className="w-4 h-4" />
          Filters:
        </div>
        <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)} className="input-field w-auto text-sm py-2">
          <option value="">All Severities</option>
          {['critical', 'high', 'medium', 'low'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field w-auto text-sm py-2">
          <option value="">All Types</option>
          {['motion', 'intrusion', 'offline', 'tampering', 'fire', 'loitering'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterResolved} onChange={(e) => setFilterResolved(e.target.value)} className="input-field w-auto text-sm py-2">
          <option value="">All Status</option>
          <option value="false">Unresolved</option>
          <option value="true">Resolved</option>
        </select>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {alerts.map((alert) => {
          const Icon = typeIcons[alert.type] || AlertTriangle;
          return (
            <div key={alert._id} className={`glass-card p-5 border-l-4 ${alert.isResolved ? 'border-dark-600 opacity-60' : severityColor[alert.severity].split(' ')[2] || 'border-dark-600'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${severityColor[alert.severity].split(' ').slice(0, 2).join(' ')}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${severityColor[alert.severity]}`}>
                      {alert.severity}
                    </span>
                    <span className="text-xs text-dark-400 capitalize bg-dark-700/50 px-2 py-0.5 rounded-full">{alert.type}</span>
                    {alert.isResolved && (
                      <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-white font-medium">{alert.message}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-dark-400">
                    <span>{alert.camera?.name}</span>
                    <span>{alert.camera?.location}</span>
                    <span>{new Date(alert.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {!alert.isResolved && isAdmin && (
                  <button onClick={() => handleResolve(alert._id)} className="btn-ghost text-sm border border-dark-600/50 flex items-center gap-1 flex-shrink-0">
                    <CheckCircle className="w-4 h-4" />
                    Resolve
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {alerts.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Bell className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">No alerts found</p>
        </div>
      )}
    </div>
  );
}
