import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import {
  HardDrive, Cpu, MemoryStick, Thermometer, Database, Wifi,
  WifiOff, AlertTriangle, Server, Clock, ChevronRight, Activity
} from 'lucide-react';

export default function NVRMonitor() {
  const [nvrs, setNvrs] = useState([]);
  const [stats, setStats] = useState({ total: 0, online: 0, totalStorage: 0, usedStorage: 0, avgCpu: 0, avgRam: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedNvr, setSelectedNvr] = useState(null);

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
      <div>
        <h1 className="text-2xl font-bold text-white">NVR Monitoring</h1>
        <p className="text-dark-400 mt-1">Monitor Network Video Recorder status and performance</p>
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
              <div className="mt-4 pt-4 border-t border-dark-700/50 text-sm space-y-2">
                <div className="flex justify-between"><span className="text-dark-400">Firmware</span><span className="text-white">{nvr.firmware}</span></div>
                <div className="flex justify-between"><span className="text-dark-400">Last Checked</span><span className="text-white">{new Date(nvr.lastChecked).toLocaleString()}</span></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
