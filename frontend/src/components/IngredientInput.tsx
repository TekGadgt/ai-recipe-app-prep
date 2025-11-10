import React, { useState, KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { useNotification } from '../context/NotificationContext';

const IngredientInput: React.FC = () => {
  const [newIngredient, setNewIngredient] = useState('');
  const { currentSession, addIngredient, removeIngredient } = useSession();
  const { showError } = useNotification();

  const handleAddIngredient = () => {
    const ingredient = newIngredient.trim();
    
    if (!ingredient) {
      showError('Invalid Input', 'Please enter an ingredient name');
      return;
    }

    if (ingredient.length > 50) {
      showError('Too Long', 'Ingredient name must be 50 characters or less');
      return;
    }

    // Check for duplicates
    const exists = currentSession?.ingredients.some(
      ing => ing.name.toLowerCase() === ingredient.toLowerCase()
    );

    if (exists) {
      showError('Duplicate', 'This ingredient is already in the list');
      return;
    }

    addIngredient(ingredient);
    setNewIngredient('');
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddIngredient();
    }
  };

  const handleRemoveIngredient = (ingredientId: string) => {
    removeIngredient(ingredientId);
  };

  return (
    <div className="space-y-4">
      {/* Add Ingredient Form */}
      <div className="flex space-x-2">
        <input
          type="text"
          value={newIngredient}
          onChange={(e) => setNewIngredient(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter an ingredient..."
          className="input flex-1"
          maxLength={50}
        />
        <button
          onClick={handleAddIngredient}
          disabled={!newIngredient.trim()}
          className="btn btn-primary px-3"
          title="Add ingredient"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Ingredients List */}
      {currentSession?.ingredients && currentSession.ingredients.length > 0 ? (
        <div className="space-y-2">
          {currentSession.ingredients.map((ingredient) => (
            <div
              key={ingredient.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex-1">
                <span className="font-medium text-gray-900 capitalize">
                  {ingredient.name}
                </span>
                {ingredient.addedBy && (
                  <span className="text-sm text-gray-500 ml-2">
                    added by {ingredient.addedBy}
                  </span>
                )}
              </div>
              <button
                onClick={() => handleRemoveIngredient(ingredient.id)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                title="Remove ingredient"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p>No ingredients added yet</p>
          <p className="text-sm">Start by adding ingredients you have available</p>
        </div>
      )}

      {/* Ingredient Count */}
      {currentSession?.ingredients && currentSession.ingredients.length > 0 && (
        <div className="text-sm text-gray-600 text-center">
          {currentSession.ingredients.length} ingredient{currentSession.ingredients.length !== 1 ? 's' : ''} added
        </div>
      )}
    </div>
  );
};

export default IngredientInput;