import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  Bell, CheckCheck, AlertTriangle, Info, AlertCircle, Settings,
  Circle, Trash2
} from 'lucide-react';

const typeConfig = {
  alert: { icon: AlertTriangle, color: 'bg-red-500/20 text-red-400' },
  warning: { icon: AlertCircle, color: 'bg-amber-500/20 text-amber-400' },
  system: { icon: Settings, color: 'bg-purple-500/20 text-purple-400' },
  info: { icon: Info, color: 'bg-blue-500/20 text-blue-400' },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchNotifications = () => {
    API.get('/notifications').then(({ data }) => { setNotifications(data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-dark-400 mt-1">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-ghost border border-dark-600/50 flex items-center gap-2">
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 glass-card p-1 w-fit">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'read', label: 'Read' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              filter === tab.key ? 'bg-blue-600 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filtered.map((notif) => {
          const config = typeConfig[notif.type] || typeConfig.info;
          const Icon = config.icon;
          return (
            <div
              key={notif._id}
              onClick={() => !notif.isRead && handleMarkRead(notif._id)}
              className={`glass-card p-4 flex items-start gap-4 cursor-pointer transition-all ${
                !notif.isRead ? 'border-l-4 border-blue-500 bg-blue-500/5' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">{notif.title}</h3>
                  {!notif.isRead && <Circle className="w-2 h-2 fill-blue-400 text-blue-400" />}
                </div>
                <p className="text-sm text-dark-300 mt-0.5">{notif.message}</p>
                <p className="text-xs text-dark-500 mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
              <span className={`text-xs capitalize px-2 py-0.5 rounded-full ${config.color} flex-shrink-0`}>{notif.type}</span>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Bell className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">
            {filter === 'unread' ? 'No unread notifications' : 'No notifications found'}
          </p>
        </div>
      )}
    </div>
  );
}
