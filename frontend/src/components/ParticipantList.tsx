import React from 'react';
import { Users, Crown, User } from 'lucide-react';
import { useSession } from '../context/SessionContext';

const ParticipantList: React.FC = () => {
  const { currentSession, currentParticipant } = useSession();

  if (!currentSession) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center mb-4">
        <Users className="w-5 h-5 text-indigo-600 mr-2" />
        <h3 className="font-semibold text-gray-900">
          Participants ({currentSession.participants.filter(p => p.isActive !== false).length})
        </h3>
      </div>

      <div className="space-y-3">
        {currentSession.participants
          .filter(participant => participant.isActive !== false)
          .map((participant) => (
          <div
            key={participant.id}
            className={`flex items-center p-3 rounded-lg border ${
              participant.id === currentParticipant?.id
                ? 'bg-indigo-50 border-indigo-200'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex-shrink-0 mr-3">
              {participant.isHost ? (
                <Crown className="w-5 h-5 text-yellow-600" />
              ) : (
                <User className="w-5 h-5 text-gray-600" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center">
                <span className="font-medium text-gray-900 truncate">
                  {participant.name}
                </span>
                {participant.id === currentParticipant?.id && (
                  <span className="ml-2 text-xs text-indigo-600 font-medium">
                    (You)
                  </span>
                )}
              </div>
              
              <div className="text-xs text-gray-500">
                {participant.isHost ? 'Host' : 'Participant'}
              </div>
            </div>

            {/* Connection Status Indicator */}
            <div className="flex-shrink-0">
              <div className="w-2 h-2 bg-green-400 rounded-full" title="Online" />
            </div>
          </div>
        ))}
      </div>

      {/* Session Info */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-1">
          <div>Created: {new Date(currentSession.createdAt).toLocaleDateString()}</div>
          <div>
            Last activity: {new Date(currentSession.lastActivity).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-center">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {currentSession.ingredients.length}
          </div>
          <div className="text-xs text-gray-600">Ingredients</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {currentSession.recipes.length}
          </div>
          <div className="text-xs text-gray-600">Recipes</div>
        </div>
      </div>
    </div>
  );
};

export default ParticipantList;