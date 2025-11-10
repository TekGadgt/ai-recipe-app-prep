import React, { useState } from 'react';
import { ChefHat, Users, Sparkles } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from './LoadingSpinner';
import ConnectionStatus from './ConnectionStatus';

const Home: React.FC = () => {
  const [hostName, setHostName] = useState('');
  const [joinSessionId, setJoinSessionId] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [showJoinForm, setShowJoinForm] = useState(false);
  
  const { createSession, joinSession, isLoading, error } = useSession();
  const { showError, showSuccess } = useNotification();

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!hostName.trim()) {
      showError('Invalid Input', 'Please enter your name');
      return;
    }

    try {
      await createSession(hostName.trim());
      showSuccess('Session Created', 'Your collaborative session is ready!');
    } catch (err) {
      showError('Session Error', 'Failed to create session. Please try again.');
    }
  };

  const handleJoinSession = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!participantName.trim() || !joinSessionId.trim()) {
      showError('Invalid Input', 'Please fill in all fields');
      return;
    }

    try {
      await joinSession(joinSessionId.trim(), participantName.trim());
      showSuccess('Joined Session', 'Welcome to the session!');
    } catch (err) {
      showError('Join Error', 'Failed to join session. Please check the session ID.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <ChefHat className="w-16 h-16 text-indigo-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Recipe AI
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate delicious recipes from your ingredients using AI, collaborate with friends, and vote on your favorites
          </p>
          <div className="mt-6 flex justify-center">
            <ConnectionStatus />
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="text-center p-6 bg-white rounded-xl shadow-lg border border-gray-100">
            <Sparkles className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">AI-Powered Recipes</h3>
            <p className="text-gray-600">
              Get creative recipe suggestions based on ingredients you have at home
            </p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-lg border border-gray-100">
            <Users className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Collaborate</h3>
            <p className="text-gray-600">
              Add ingredients together with friends and family in real-time
            </p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-lg border border-gray-100">
            <ChefHat className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Vote & Choose</h3>
            <p className="text-gray-600">
              Vote on your favorite recipes and decide what to cook together
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="max-w-2xl mx-auto">
          {!showJoinForm ? (
            <div className="space-y-4">
              {/* Create Session Form */}
              <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
                <h2 className="text-2xl font-semibold mb-6 text-center">Start a New Session</h2>
                <form onSubmit={handleCreateSession} className="space-y-4">
                  <div>
                    <label htmlFor="hostName" className="block text-sm font-medium text-gray-700 mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="hostName"
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      className="input"
                      placeholder="Enter your name"
                      maxLength={50}
                      disabled={isLoading}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || !hostName.trim()}
                    className="btn btn-primary w-full py-3 text-lg"
                  >
                    {isLoading ? (
                      <LoadingSpinner size="small" className="mx-auto" />
                    ) : (
                      'Create Session'
                    )}
                  </button>
                </form>
              </div>

              {/* Join Session Button */}
              <div className="text-center">
                <button
                  onClick={() => setShowJoinForm(true)}
                  className="btn btn-secondary"
                  disabled={isLoading}
                >
                  Join Existing Session
                </button>
              </div>
            </div>
          ) : (
            /* Join Session Form */
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-2xl font-semibold mb-6 text-center">Join a Session</h2>
              <form onSubmit={handleJoinSession} className="space-y-4">
                <div>
                  <label htmlFor="participantName" className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="participantName"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    className="input"
                    placeholder="Enter your name"
                    maxLength={50}
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label htmlFor="sessionId" className="block text-sm font-medium text-gray-700 mb-2">
                    Session ID
                  </label>
                  <input
                    type="text"
                    id="sessionId"
                    value={joinSessionId}
                    onChange={(e) => setJoinSessionId(e.target.value)}
                    className="input"
                    placeholder="Enter session ID"
                    disabled={isLoading}
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => setShowJoinForm(false)}
                    className="btn btn-secondary flex-1"
                    disabled={isLoading}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !participantName.trim() || !joinSessionId.trim()}
                    className="btn btn-primary flex-1"
                  >
                    {isLoading ? (
                      <LoadingSpinner size="small" className="mx-auto" />
                    ) : (
                      'Join Session'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-center">{error}</p>
            </div>
          )}
        </div>

        {/* PWA Info */}
        <div className="text-center mt-12 text-sm text-gray-500">
          <p>💡 Install this app on your device for the best experience!</p>
        </div>
      </div>
    </div>
  );
};

export default Home;