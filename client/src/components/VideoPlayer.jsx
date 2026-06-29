import { useState } from 'react';
import { Video, WifiOff } from 'lucide-react';

export default function VideoPlayer({ streamUrl, cameraName, isOnline }) {
  const [status, setStatus] = useState('connecting');

  if (!streamUrl) {
    return (
      <div className="relative w-full aspect-video bg-dark-900 rounded-lg overflow-hidden flex items-center justify-center">
        <Video className="w-10 h-10 text-dark-500" />
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video bg-dark-900 rounded-lg overflow-hidden">
      <img
        src={streamUrl}
        alt={cameraName}
        className="w-full h-full object-contain"
        style={{ display: status === 'streaming' ? 'block' : 'none' }}
        onLoad={() => setStatus('streaming')}
        onError={() => setStatus('error')}
      />

      {status !== 'streaming' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {status === 'connecting' && (
            <>
              <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-3" />
              <p className="text-dark-400 text-sm">Connecting to {cameraName}...</p>
            </>
          )}
          {status === 'error' && (
            <>
              <WifiOff className="w-10 h-10 text-red-400 mb-3" />
              <p className="text-dark-400 text-sm">Connection failed</p>
            </>
          )}
        </div>
      )}

      {status === 'streaming' && (
        <div className="absolute top-2 left-2 flex items-center gap-2 z-10">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-white/70 bg-black/50 px-2 py-0.5 rounded">LIVE</span>
        </div>
      )}
    </div>
  );
}
