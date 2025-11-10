import React, { useState } from 'react';
import { Users, LogOut, Copy, Check } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { useNotification } from '../context/NotificationContext';
import IngredientInput from './IngredientInput';
import RecipeList from './RecipeList';
import ParticipantList from './ParticipantList';

const SessionView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const { currentSession, currentParticipant, leaveSession, generateRecipes } = useSession();
  const { showSuccess, showError } = useNotification();

  if (!currentSession || !currentParticipant) {
    return null;
  }

  const handleCopySessionId = async () => {
    try {
      await navigator.clipboard.writeText(currentSession.id);
      setCopied(true);
      showSuccess('Copied!', 'Session ID copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      showError('Copy Failed', 'Unable to copy session ID');
    }
  };

  const handleGenerateRecipes = async () => {
    if (currentSession.ingredients.length === 0) {
      showError('No Ingredients', 'Please add some ingredients first');
      return;
    }

    try {
      const ingredientNames = currentSession.ingredients.map(ing => ing.name);
      await generateRecipes(ingredientNames);
      showSuccess('Recipes Generated', 'AI has created new recipe suggestions!');
    } catch (error) {
      showError('Generation Failed', 'Unable to generate recipes. Please try again.');
    }
  };

  const handleLeaveSession = () => {
    if (window.confirm('Are you sure you want to leave this session?')) {
      leaveSession();
      showSuccess('Left Session', 'You have left the collaborative session');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Users className="w-6 h-6 text-indigo-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Recipe Session
                </h1>
                <p className="text-sm text-gray-600">
                  Host: {currentSession.hostName}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Session ID */}
              <div className="hidden md:flex items-center space-x-2">
                <span className="text-sm text-gray-600">Session ID:</span>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  {currentSession.id.slice(0, 8)}...
                </code>
                <button
                  onClick={handleCopySessionId}
                  className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                  title="Copy session ID"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              {/* Leave Session */}
              <button
                onClick={handleLeaveSession}
                className="btn btn-secondary flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Leave</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Participants */}
          <div className="lg:col-span-1">
            <ParticipantList />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Ingredients Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Ingredients ({currentSession.ingredients.length})
                </h2>
                {currentParticipant.isHost && currentSession.ingredients.length > 0 && (
                  <button
                    onClick={handleGenerateRecipes}
                    className="btn btn-primary"
                  >
                    Generate Recipes
                  </button>
                )}
              </div>
              <IngredientInput />
            </div>

            {/* Recipes Section */}
            {currentSession.recipes.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  Recipe Suggestions ({currentSession.recipes.length})
                </h2>
                <RecipeList />
              </div>
            )}

            {/* Empty State */}
            {currentSession.ingredients.length === 0 && currentSession.recipes.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <Users className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Let's Get Cooking!
                </h3>
                <p className="text-gray-600">
                  Start by adding ingredients that you have available. 
                  Everyone in the session can contribute!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionView;