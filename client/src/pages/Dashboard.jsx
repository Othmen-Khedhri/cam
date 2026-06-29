import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Camera, Video, AlertTriangle, HardDrive, Activity, Shield,
  TrendingUp, Eye, Wifi, WifiOff, Clock, ChevronRight, Users,
  RefreshCw
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const REFRESH_INTERVAL = 10000;

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [activityData, setActivityData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const [dashRes, activityRes] = await Promise.all([
        API.get('/dashboard/stats'),
        API.get('/history/activity/hourly'),
      ]);
      setStats(dashRes.data);
      setActivityData(activityRes.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(), REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  const { cameras = {}, alerts = {}, nvr = {}, recentAlerts = [] } = stats;

  const cameraStatusData = [
    { name: 'Online', value: cameras.online },
    { name: 'Offline', value: cameras.offline },
    { name: 'Maintenance', value: cameras.maintenance },
  ];

  const severityColor = {
    critical: 'text-red-400 bg-red-500/20',
    high: 'text-orange-400 bg-orange-500/20',
    medium: 'text-amber-400 bg-amber-500/20',
    low: 'text-blue-400 bg-blue-500/20',
  };

  const statCards = [
    { label: 'Total Cameras', value: cameras.total, icon: Camera, color: 'from-blue-600 to-blue-400', link: '/cameras' },
    { label: 'Online', value: cameras.online, icon: Wifi, color: 'from-emerald-600 to-emerald-400', link: '/cameras' },
    { label: 'Active Alerts', value: alerts.unresolved, icon: AlertTriangle, color: 'from-red-600 to-red-400', link: '/alerts' },
    { label: 'NVR Systems', value: nvr.total, icon: HardDrive, color: 'from-purple-600 to-purple-400', link: '/nvr' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-dark-400 mt-1">System overview and real-time monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(true)}
            className={`p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-700/50 transition-all ${refreshing ? 'animate-spin' : ''}`}
            title="Refresh now"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 glass-card">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-sm text-dark-300">Live</span>
            <span className="text-sm text-dark-500">|</span>
            <Clock className="w-4 h-4 text-dark-400" />
            <span className="text-sm text-dark-300">{lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Link key={stat.label} to={stat.link} className="glass-card-hover p-5 group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <ChevronRight className="w-5 h-5 text-dark-500 group-hover:text-blue-400 transition-colors" />
            </div>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart - now from real DB data */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Activity (24h)
            <span className="text-xs text-dark-500 ml-auto">auto-refresh 10s</span>
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorMotion" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" stroke="#475569" tick={{ fontSize: 11 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0' }} />
              <Area type="monotone" dataKey="motion" stroke="#3b82f6" fillOpacity={1} fill="url(#colorMotion)" strokeWidth={2} name="Motion Events" />
              <Area type="monotone" dataKey="alerts" stroke="#ef4444" fillOpacity={1} fill="url(#colorAlerts)" strokeWidth={2} name="Alerts" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Camera Status Pie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-400" />
            Camera Status
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={cameraStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" stroke="none">
                {cameraStatusData.map((_, index) => (
                  <Cell key={index} fill={['#10b981', '#ef4444', '#8b5cf6'][index]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {cameraStatusData.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#10b981', '#ef4444', '#8b5cf6'][i] }} />
                  <span className="text-dark-300">{item.name}</span>
                </div>
                <span className="text-white font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Recent Alerts
            </h3>
            <Link to="/alerts" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div key={alert._id} className="flex items-center gap-4 p-3 rounded-xl bg-dark-800/50 hover:bg-dark-700/50 transition-colors">
                <div className={`px-2.5 py-1 rounded-lg text-xs font-medium ${severityColor[alert.severity]}`}>
                  {alert.severity}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{alert.message}</p>
                  <p className="text-xs text-dark-400">{alert.camera?.name} - {alert.camera?.location}</p>
                </div>
                <span className="text-xs text-dark-500 whitespace-nowrap">
                  {new Date(alert.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
            {recentAlerts.length === 0 && (
              <p className="text-center text-dark-400 py-8">No active alerts</p>
            )}
          </div>
        </div>

        {/* NVR & Storage */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-purple-400" />
            System Resources
          </h3>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-300">Storage Usage</span>
                <span className="text-white font-medium">{nvr.usedStorage} / {nvr.totalStorage} GB</span>
              </div>
              <div className="w-full h-3 bg-dark-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    (nvr.usedStorage / nvr.totalStorage) > 0.85 ? 'bg-gradient-to-r from-red-500 to-red-400' : 'bg-gradient-to-r from-blue-500 to-blue-400'
                  }`}
                  style={{ width: `${nvr.totalStorage ? (nvr.usedStorage / nvr.totalStorage) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-300">CPU Usage</span>
                <span className="text-white font-medium">{nvr.avgCpu}%</span>
              </div>
              <div className="w-full h-3 bg-dark-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500" style={{ width: `${nvr.avgCpu}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-300">RAM Usage</span>
                <span className="text-white font-medium">{nvr.avgRam}%</span>
              </div>
              <div className="w-full h-3 bg-dark-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500" style={{ width: `${nvr.avgRam}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-dark-700/50">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{cameras.recording}</p>
                <p className="text-xs text-dark-400">Recording Now</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{nvr.online}/{nvr.total}</p>
                <p className="text-xs text-dark-400">NVR Online</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
