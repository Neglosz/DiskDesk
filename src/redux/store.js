import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import recipeReducer from './slices/recipeSlice';
import favoriteReducer from './slices/favoriteSlice';
import themeReducer from './slices/themeSlice';
import reviewReducer from './slices/reviewSlice';
import shoppingListReducer from './slices/shoppingListSlice';
import cookingHistoryReducer from './slices/cookingHistorySlice';
import collectionReducer from './slices/collectionSlice';
import nutritionReducer from './slices/nutritionSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    recipe: recipeReducer,
    favorite: favoriteReducer,
    theme: themeReducer,
    review: reviewReducer,
    shoppingList: shoppingListReducer,
    cookingHistory: cookingHistoryReducer,
    collection: collectionReducer,
    nutrition: nutritionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore Firebase and other non-serializable values
        ignoredActions: ['auth/login', 'auth/register'],
        ignoredPaths: ['auth.user'],
      },
    }),
});

export default store;
