import React from 'react';
import Home from './Home';
import SessionView from './SessionView';
import { useSession } from '../context/SessionContext';
import LoadingSpinner from './LoadingSpinner';

const AppRouter: React.FC = () => {
  const { currentSession, isLoading, isRecovering } = useSession();

  if (isLoading || isRecovering) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">
            {isRecovering ? 'Reconnecting to your session...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (currentSession) {
    return <SessionView />;
  }

  return <Home />;
};

export default AppRouter;