import React from 'react';
import { ThumbsUp, ThumbsDown, Clock, ChefHat, Users } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { Recipe } from '../types';

const RecipeList: React.FC = () => {
  const { currentSession, voteForRecipe, currentParticipant } = useSession();

  if (!currentSession?.recipes || currentSession.recipes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <ChefHat className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>No recipes generated yet</p>
        <p className="text-sm">Add ingredients and generate recipes to get started</p>
      </div>
    );
  }

  const handleVote = (recipeId: string, voteType: 'up' | 'down') => {
    voteForRecipe(recipeId, voteType);
  };

  const getUserVote = (recipe: Recipe) => {
    if (!recipe.voters || !currentParticipant) return null;
    return recipe.voters.find(vote => vote.participantId === currentParticipant.id);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'hard':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  // Sort recipes by votes (highest first)
  const sortedRecipes = [...currentSession.recipes].sort((a, b) => b.votes - a.votes);

  return (
    <div className="space-y-6">
      {sortedRecipes.map((recipe, index) => {
        const userVote = getUserVote(recipe);
        
        return (
          <div key={recipe.id} className="border border-gray-200 rounded-lg p-6 bg-white">
            {/* Recipe Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  {index === 0 && recipe.votes > 0 && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full mr-2">
                      🏆 Top Choice
                    </span>
                  )}
                  <h3 className="text-xl font-semibold text-gray-900">
                    {recipe.name}
                  </h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {recipe.cookingTime}
                  </div>
                  <div className="flex items-center">
                    <ChefHat className="w-4 h-4 mr-1" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
                      {recipe.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {recipe.servings} serving{recipe.servings !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              {/* Voting */}
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => handleVote(recipe.id, 'up')}
                  className={`p-2 rounded-lg transition-colors ${
                    userVote?.type === 'up'
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-600'
                  }`}
                  title="Upvote recipe"
                >
                  <ThumbsUp className="w-4 h-4" />
                </button>
                
                <span className={`font-semibold min-w-[2rem] text-center ${
                  recipe.votes > 0 ? 'text-green-600' : 
                  recipe.votes < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {recipe.votes}
                </span>
                
                <button
                  onClick={() => handleVote(recipe.id, 'down')}
                  className={`p-2 rounded-lg transition-colors ${
                    userVote?.type === 'down'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                  title="Downvote recipe"
                >
                  <ThumbsDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Ingredients */}
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">Ingredients:</h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {recipe.ingredients.map((ingredient, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700">{ingredient.item}</span>
                    <span className="text-gray-500 font-medium">{ingredient.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">Instructions:</h4>
              <ol className="space-y-2">
                {recipe.instructions.map((instruction, idx) => (
                  <li key={idx} className="flex text-sm">
                    <span className="font-medium text-indigo-600 mr-3 flex-shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="text-gray-700">{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Tags */}
            {recipe.tags && recipe.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {recipe.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default RecipeList;