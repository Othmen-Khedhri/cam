import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import VideoPlayer from '../components/VideoPlayer';
import toast from 'react-hot-toast';
import {
  Video, Maximize2, LayoutGrid, Wifi, WifiOff,
  Camera, MapPin, Circle, Play, Square, X, Loader2, MonitorPlay,
  Info, Shield, HardDrive, Cpu, Eye, Mic, Moon, Move, Calendar,
  Wrench, Network, Tag, FileText, Gauge
} from 'lucide-react';

export default function Cameras() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gridSize, setGridSize] = useState(4);
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [filter, setFilter] = useState('all');
  const [activeStreams, setActiveStreams] = useState({});
  const [streamLoading, setStreamLoading] = useState({});

  const fetchCameras = useCallback(() => {
    API.get('/cameras').then(({ data }) => { setCameras(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const fetchActiveStreams = useCallback(() => {
    API.get('/streams/active').then(({ data }) => {
      const map = {};
      data.forEach((s) => { map[s.cameraId] = s; });
      setActiveStreams(map);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchCameras();
    fetchActiveStreams();
    const interval = setInterval(() => { fetchCameras(); fetchActiveStreams(); }, 10000);
    return () => clearInterval(interval);
  }, [fetchCameras, fetchActiveStreams]);

  const startStream = async (e, cameraId) => {
    e.stopPropagation();
    setStreamLoading((prev) => ({ ...prev, [cameraId]: true }));
    try {
      const { data } = await API.post(`/streams/${cameraId}/start`);
      setActiveStreams((prev) => ({ ...prev, [cameraId]: { cameraId, streamUrl: data.streamUrl } }));
      toast.success('Stream started');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start stream');
    } finally {
      setStreamLoading((prev) => ({ ...prev, [cameraId]: false }));
    }
  };

  const startTestStream = async (e, cameraId) => {
    e.stopPropagation();
    setStreamLoading((prev) => ({ ...prev, [cameraId]: true }));
    try {
      const { data } = await API.post(`/streams/test/${cameraId}`);
      setActiveStreams((prev) => ({ ...prev, [cameraId]: { cameraId, streamUrl: data.streamUrl } }));
      toast.success('Test stream started');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start test stream');
    } finally {
      setStreamLoading((prev) => ({ ...prev, [cameraId]: false }));
    }
  };

  const stopStream = async (e, cameraId) => {
    e.stopPropagation();
    try {
      await API.post(`/streams/${cameraId}/stop`);
      setActiveStreams((prev) => { const n = { ...prev }; delete n[cameraId]; return n; });
      toast.success('Stream stopped');
    } catch (err) {
      toast.error('Failed to stop stream');
    }
  };

  const filtered = cameras.filter(c => filter === 'all' || c.status === filter);

  const statusBadge = (status) => {
    const map = { online: 'badge-online', offline: 'badge-offline', maintenance: 'badge-maintenance' };
    return map[status] || 'badge-offline';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Camera Feeds</h1>
          <p className="text-dark-400 mt-1">
            {cameras.filter(c => c.status === 'online').length} of {cameras.length} cameras online
            {Object.keys(activeStreams).length > 0 && (
              <span className="text-emerald-400 ml-2">| {Object.keys(activeStreams).length} streaming</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 glass-card p-1">
            {['all', 'online', 'offline', 'maintenance'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-all ${
                  filter === f ? 'bg-blue-600 text-white' : 'text-dark-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 glass-card p-1">
            {[2, 4, 6].map((size) => (
              <button
                key={size}
                onClick={() => setGridSize(size)}
                className={`p-2 rounded-lg transition-all ${gridSize === size ? 'bg-blue-600 text-white' : 'text-dark-400 hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Camera Grid */}
      <div className={`grid gap-4 ${
        gridSize === 2 ? 'grid-cols-1 md:grid-cols-2' :
        gridSize === 4 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' :
        'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
      }`}>
        {filtered.map((camera) => {
          const stream = activeStreams[camera._id];
          const isStreamLoading = streamLoading[camera._id];

          return (
            <div
              key={camera._id}
              className="glass-card-hover overflow-hidden group cursor-pointer"
              onClick={() => setSelectedCamera(camera)}
            >
              {/* Camera Feed */}
              <div className="relative aspect-video bg-dark-800 overflow-hidden">
                {stream ? (
                  <VideoPlayer
                    streamUrl={stream.streamUrl}
                    cameraName={camera.name}
                    isOnline={camera.status === 'online'}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-dark-700 to-dark-900 flex items-center justify-center">
                    {camera.status === 'online' ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <Video className="w-12 h-12 text-dark-500" />
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)'
                        }} />
                      </>
                    ) : (
                      <div className="text-center">
                        <WifiOff className="w-10 h-10 text-dark-500 mx-auto mb-2" />
                        <p className="text-dark-500 text-sm">{camera.status === 'maintenance' ? 'Under Maintenance' : 'No Signal'}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Overlay Info */}
                <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                  <span className={statusBadge(camera.status)}>
                    <span className="flex items-center gap-1">
                      <Circle className={`w-2 h-2 fill-current ${camera.status === 'online' ? 'animate-pulse' : ''}`} />
                      {camera.status}
                    </span>
                  </span>
                  {camera.recording && camera.status === 'online' && (
                    <span className="bg-red-500/90 text-white px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1">
                      <Circle className="w-2 h-2 fill-current animate-pulse" />
                      REC
                    </span>
                  )}
                </div>

                {/* Stream Controls */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <span className="text-xs text-white/70 bg-black/50 px-2 py-1 rounded">{camera.resolution}</span>
                  <div className="flex items-center gap-2">
                    {stream ? (
                      <button onClick={(e) => stopStream(e, camera._id)} className="p-1.5 bg-red-500/80 rounded-lg hover:bg-red-500 transition-colors" title="Stop Stream">
                        <Square className="w-4 h-4 text-white" />
                      </button>
                    ) : (
                      <>
                        {camera.status === 'online' && (
                          <button onClick={(e) => startStream(e, camera._id)} disabled={isStreamLoading} className="p-1.5 bg-emerald-500/80 rounded-lg hover:bg-emerald-500 transition-colors disabled:opacity-50" title="Start Stream">
                            {isStreamLoading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Play className="w-4 h-4 text-white" />}
                          </button>
                        )}
                        <button onClick={(e) => startTestStream(e, camera._id)} disabled={isStreamLoading} className="p-1.5 bg-blue-500/80 rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50" title="Test Pattern">
                          <MonitorPlay className="w-4 h-4 text-white" />
                        </button>
                      </>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); setSelectedCamera(camera); }} className="p-1.5 bg-black/50 rounded-lg hover:bg-black/70 transition-colors">
                      <Maximize2 className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Camera Info */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-white truncate">{camera.name}</h3>
                <p className="text-xs text-dark-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" />
                  {camera.location}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-dark-500">{camera.ipAddress}</span>
                  <span className="text-xs text-dark-500 capitalize">{camera.type}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Camera Detail Modal */}
      {selectedCamera && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => setSelectedCamera(null)}>
          <div className="w-full max-w-6xl glass-card overflow-hidden my-auto" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-dark-700/50">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  selectedCamera.status === 'online' ? 'bg-emerald-500/20' : selectedCamera.status === 'offline' ? 'bg-red-500/20' : 'bg-purple-500/20'
                }`}>
                  <Camera className={`w-5 h-5 ${
                    selectedCamera.status === 'online' ? 'text-emerald-400' : selectedCamera.status === 'offline' ? 'text-red-400' : 'text-purple-400'
                  }`} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">{selectedCamera.name}</h2>
                  <p className="text-sm text-dark-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedCamera.location}</p>
                </div>
                <span className={statusBadge(selectedCamera.status)}>{selectedCamera.status}</span>
                {selectedCamera.recording && (
                  <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                    <Circle className="w-2 h-2 fill-current animate-pulse" /> REC
                  </span>
                )}
              </div>
              <button onClick={() => setSelectedCamera(null)} className="text-dark-400 hover:text-white p-2 rounded-lg hover:bg-dark-700/50">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col lg:flex-row">
              {/* Video Feed */}
              <div className="lg:w-2/3">
                {activeStreams[selectedCamera._id] ? (
                  <VideoPlayer
                    streamUrl={activeStreams[selectedCamera._id].streamUrl}
                    cameraName={selectedCamera.name}
                    isOnline={selectedCamera.status === 'online'}
                  />
                ) : (
                  <div className="aspect-video bg-dark-900 flex items-center justify-center">
                    <div className="text-center">
                      <Video className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                      <div className="flex items-center gap-3 justify-center">
                        {selectedCamera.status === 'online' && (
                          <button onClick={(e) => startStream(e, selectedCamera._id)} disabled={streamLoading[selectedCamera._id]} className="btn-primary flex items-center gap-2">
                            {streamLoading[selectedCamera._id] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                            Start Live
                          </button>
                        )}
                        <button onClick={(e) => startTestStream(e, selectedCamera._id)} disabled={streamLoading[selectedCamera._id]} className="btn-ghost border border-dark-600/50 flex items-center gap-2">
                          <MonitorPlay className="w-4 h-4" /> Test Pattern
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {activeStreams[selectedCamera._id] && (
                  <div className="p-3 flex items-center justify-end gap-2 border-t border-dark-700/50">
                    <button onClick={(e) => stopStream(e, selectedCamera._id)} className="btn-danger py-1.5 px-4 text-sm flex items-center gap-1">
                      <Square className="w-3 h-3" /> Stop Stream
                    </button>
                  </div>
                )}
              </div>

              {/* Details Panel */}
              <div className="lg:w-1/3 border-l border-dark-700/50 p-5 overflow-y-auto max-h-[70vh]">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-400" /> Camera Details
                </h3>

                <div className="space-y-4">
                  {/* Device Info */}
                  <div className="space-y-2">
                    <p className="text-xs text-dark-500 uppercase tracking-wider font-medium">Device</p>
                    <DetailRow icon={Tag} label="Brand" value={selectedCamera.brand || '—'} />
                    <DetailRow icon={Cpu} label="Model" value={selectedCamera.model || '—'} />
                    <DetailRow icon={Shield} label="Firmware" value={selectedCamera.firmware || '—'} />
                    <DetailRow icon={Network} label="MAC Address" value={selectedCamera.macAddress || '—'} />
                  </div>

                  {/* Network */}
                  <div className="space-y-2 pt-3 border-t border-dark-700/30">
                    <p className="text-xs text-dark-500 uppercase tracking-wider font-medium">Network</p>
                    <DetailRow icon={Wifi} label="IP Address" value={`${selectedCamera.ipAddress}:${selectedCamera.port}`} mono />
                    <DetailRow icon={MapPin} label="Zone" value={selectedCamera.zone} />
                    <DetailRow icon={Camera} label="Type" value={selectedCamera.type} capitalize />
                  </div>

                  {/* Video Settings */}
                  <div className="space-y-2 pt-3 border-t border-dark-700/30">
                    <p className="text-xs text-dark-500 uppercase tracking-wider font-medium">Video</p>
                    <DetailRow icon={Maximize2} label="Resolution" value={selectedCamera.resolution} />
                    <DetailRow icon={FileText} label="Codec" value={selectedCamera.codec || 'H.264'} />
                    <DetailRow icon={Gauge} label="Frame Rate" value={`${selectedCamera.fps || 30} FPS`} />
                    <DetailRow icon={HardDrive} label="Storage" value={selectedCamera.storageType?.replace('_', ' ') || 'NVR'} capitalize />
                  </div>

                  {/* Features */}
                  <div className="space-y-2 pt-3 border-t border-dark-700/30">
                    <p className="text-xs text-dark-500 uppercase tracking-wider font-medium">Features</p>
                    <div className="flex flex-wrap gap-2">
                      <FeatureBadge enabled={selectedCamera.nightVision} icon={Moon} label="Night Vision" />
                      <FeatureBadge enabled={selectedCamera.motionDetection} icon={Eye} label="Motion" />
                      <FeatureBadge enabled={selectedCamera.audioEnabled} icon={Mic} label="Audio" />
                      <FeatureBadge enabled={selectedCamera.ptzSupport} icon={Move} label="PTZ" />
                      <FeatureBadge enabled={selectedCamera.recording} icon={Circle} label="Recording" />
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="space-y-2 pt-3 border-t border-dark-700/30">
                    <p className="text-xs text-dark-500 uppercase tracking-wider font-medium">Maintenance</p>
                    <DetailRow icon={Calendar} label="Installed" value={selectedCamera.installDate ? new Date(selectedCamera.installDate).toLocaleDateString() : '—'} />
                    <DetailRow icon={Wrench} label="Last Service" value={selectedCamera.lastMaintenance ? new Date(selectedCamera.lastMaintenance).toLocaleDateString() : '—'} />
                    <DetailRow icon={Calendar} label="Added" value={new Date(selectedCamera.createdAt).toLocaleDateString()} />
                  </div>

                  {/* Notes */}
                  {selectedCamera.notes && (
                    <div className="pt-3 border-t border-dark-700/30">
                      <p className="text-xs text-dark-500 uppercase tracking-wider font-medium mb-2">Notes</p>
                      <p className="text-sm text-dark-300 leading-relaxed">{selectedCamera.notes}</p>
                    </div>
                  )}

                  {/* Stream URL */}
                  {selectedCamera.streamUrl && (
                    <div className="pt-3 border-t border-dark-700/30">
                      <p className="text-xs text-dark-500 uppercase tracking-wider font-medium mb-2">Stream URL</p>
                      <p className="text-xs text-dark-400 font-mono bg-dark-800/50 p-2 rounded-lg break-all">{selectedCamera.streamUrl}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Camera className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">No cameras found with filter "{filter}"</p>
        </div>
      )}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, mono, capitalize }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-dark-400 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5" /> {label}
      </span>
      <span className={`text-sm text-white ${mono ? 'font-mono text-xs' : ''} ${capitalize ? 'capitalize' : ''}`}>{value}</span>
    </div>
  );
}

function FeatureBadge({ enabled, icon: Icon, label }) {
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 ${
      enabled ? 'bg-emerald-500/15 text-emerald-400' : 'bg-dark-700/50 text-dark-500'
    }`}>
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}
