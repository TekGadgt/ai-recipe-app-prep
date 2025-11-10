import React from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useSession } from '../context/SessionContext';

const ConnectionStatus: React.FC = () => {
  const { isConnected, error, reconnect } = useSession();

  if (isConnected && !error) {
    return (
      <div className="flex items-center text-green-600 text-sm">
        <Wifi className="w-4 h-4 mr-1" />
        Connected
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center text-red-600 text-sm">
          <WifiOff className="w-4 h-4 mr-1" />
          Connection Error
        </div>
        <p className="text-red-700 text-sm">{error}</p>
        <button
          onClick={reconnect}
          className="flex items-center justify-center gap-2 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-sm transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Reconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center text-yellow-600 text-sm">
      <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
      Connecting...
    </div>
  );
};

export default ConnectionStatus;