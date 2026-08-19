/**
 * Custom Redux Hooks
 * รวม hooks ทั้งหมดเพื่อใช้แทน Context API
 */

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

// Auth
import {
  loginUser,
  registerUser,
  logoutUser,
  resetPassword,
  changePassword,
  initializeAuthListener,
  clearError as clearAuthError
} from '../redux/slices/authSlice';

// Recipe
import {
  fetchRecipes,
  fetchMyRecipes,
  fetchPopularRecipes,
  fetchRecipeById,
  addRecipe,
  updateRecipe,
  deleteRecipe,
  setFilters,
  clearFilters,
  searchRecipes as searchRecipesAction,
  selectFilteredRecipes,
  clearError as clearRecipeError
} from '../redux/slices/recipeSlice';

// Favorite
import {
  loadFavorites,
  saveFavorites,
  addFavorite,
  removeFavorite,
  clearFavorites,
  addFavoriteToFirestore,
  removeFavoriteFromFirestore,
  subscribeFavorites
} from '../redux/slices/favoriteSlice';

// Theme
import {
  toggleTheme as toggleThemeAction,
  setTheme as setThemeAction
} from '../redux/slices/themeSlice';

// Review
import {
  fetchReviews,
  addReview,
  deleteReview,
  clearError as clearReviewError,
  subscribeAllReviews,
  subscribeRecipeReviews
} from '../redux/slices/reviewSlice';

// Shopping List
import {
  loadShoppingList,
  saveShoppingList,
  addShoppingList,
  removeShoppingList,
  toggleItem,
  removeItemFromList,
  clearCheckedItems as clearCheckedAction,
  clearAllLists
} from '../redux/slices/shoppingListSlice';

// Cooking History
import {
  loadCookingHistory,
  saveCookingHistory,
  addCookingSession,
  removeCookingSession,
  clearHistory as clearHistoryAction
} from '../redux/slices/cookingHistorySlice';

// Collection
import {
  loadCollections,
  saveCollections,
  addCollection,
  updateCollection as updateCollectionAction,
  deleteCollection as deleteCollectionAction,
  addRecipeToCollection,
  removeRecipeFromCollection
} from '../redux/slices/collectionSlice';

// Nutrition
import {
  loadNutritionData,
  saveNutritionData,
  addNutritionInfo,
  clearNutritionData,
  clearError as clearNutritionError
} from '../redux/slices/nutritionSlice';

// Gemini API
import { getNutritionInfo } from '../config/gemini';

/**
 * useAuth Hook - จัดการ Authentication
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector(state => state.auth);

  useEffect(() => {
    const unsubscribe = initializeAuthListener(dispatch);
    return () => unsubscribe();
  }, [dispatch]);

  const login = async (email, password) => {
    try {
      await dispatch(loginUser({ email, password })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  const register = async (email, password) => {
    try {
      await dispatch(registerUser({ email, password })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      throw error;
    }
  };

  const resetPasswordFn = async (email) => {
    try {
      await dispatch(resetPassword(email)).unwrap();
    } catch (error) {
      throw error;
    }
  };

  const changePasswordFn = async (currentPassword, newPassword) => {
    try {
      await dispatch(changePassword({ currentPassword, newPassword })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  return {
    user,
    loading,
    error,
    login,
    register,
    logout,
    resetPassword: resetPasswordFn,
    changePassword: changePasswordFn,
    clearError: () => dispatch(clearAuthError())
  };
};

/**
 * useRecipe Hook - จัดการ Recipes
 */
export const useRecipe = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { recipes, myRecipes, popularRecipes, currentRecipe, loading, error, filters } = useSelector(state => state.recipe);
  const filteredRecipes = useSelector(selectFilteredRecipes);

  useEffect(() => {
    if (user) {
      dispatch(fetchRecipes());
      dispatch(fetchMyRecipes(user.uid));
    }
  }, [user, dispatch]);

  const fetchAllRecipes = async () => {
    try {
      await dispatch(fetchRecipes()).unwrap();
    } catch (error) {
      console.error('Error fetching recipes:', error);
    }
  };

  const fetchMyRecipesFn = async () => {
    if (!user) return;
    try {
      await dispatch(fetchMyRecipes(user.uid)).unwrap();
    } catch (error) {
      console.error('Error fetching my recipes:', error);
    }
  };

  const fetchPopularRecipesFn = async () => {
    try {
      const result = await dispatch(fetchPopularRecipes()).unwrap();
      return result;
    } catch (error) {
      console.error('Error fetching popular recipes:', error);
      return [];
    }
  };

  const getRecipeById = async (recipeId) => {
    try {
      const result = await dispatch(fetchRecipeById(recipeId)).unwrap();
      return result;
    } catch (error) {
      console.error('Error fetching recipe by ID:', error);
      return null;
    }
  };

  const addRecipeFn = async (recipeData) => {
    if (!user) throw new Error('User not authenticated');
    try {
      const result = await dispatch(addRecipe({
        recipeData,
        userId: user.uid,
        userName: user.displayName || user.email
      })).unwrap();
      return result;
    } catch (error) {
      throw error;
    }
  };

  const updateRecipeFn = async (recipeId, recipeData) => {
    if (!user) throw new Error('User not authenticated');
    try {
      const result = await dispatch(updateRecipe({
        recipeId,
        recipeData,
        userId: user.uid
      })).unwrap();
      return result;
    } catch (error) {
      throw error;
    }
  };

  const deleteRecipeFn = async (recipeId) => {
    try {
      await dispatch(deleteRecipe(recipeId)).unwrap();
      return true;
    } catch (error) {
      throw error;
    }
  };

  const searchRecipes = (searchTerm) => {
    dispatch(searchRecipesAction(searchTerm));
    return filteredRecipes;
  };

  return {
    recipes: recipes || [],
    myRecipes: myRecipes || [],
    popularRecipes: popularRecipes || [],
    currentRecipe,
    loading,
    error,
    filters,
    filteredRecipes: filteredRecipes || [],
    addRecipe: addRecipeFn,
    updateRecipe: updateRecipeFn,
    deleteRecipe: deleteRecipeFn,
    fetchAllRecipes,
    fetchMyRecipes: fetchMyRecipesFn,
    fetchPopularRecipes: fetchPopularRecipesFn,
    searchRecipes,
    getRecipeById,
    setFilters: (filters) => dispatch(setFilters(filters)),
    clearFilters: () => dispatch(clearFilters()),
    clearError: () => dispatch(clearRecipeError())
  };
};

/**
 * useFavorite Hook - จัดการ Favorites
 */
export const useFavorite = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { favorites, loading, error } = useSelector(state => state.favorite);

  // Real-time listener
  useEffect(() => {
    if (user) {
      const unsubscribe = subscribeFavorites(user.uid, dispatch);
      return () => unsubscribe(); // Cleanup listener เมื่อ component unmount
    }
  }, [user, dispatch]);

  const addFavoriteFn = async (recipe) => {
    if (!user) return false;
    try {
      // สร้าง complete favorite object พร้อม id และ timestamp
      const completeFavorite = {
        id: recipe.id || `fav-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        savedAt: recipe.savedAt || new Date().toISOString(),
        ...recipe,
      };

      // ใช้ addFavoriteToFirestore แทน saveFavorites เพื่อประสิทธิภาพที่ดีกว่า
      await dispatch(addFavoriteToFirestore({
        userId: user.uid,
        favorite: completeFavorite
      })).unwrap();
      return true;
    } catch (error) {
      console.error('Error adding favorite:', error);
      return false;
    }
  };

  const removeFavoriteFn = async (id) => {
    if (!user) return false;
    try {
      // ใช้ removeFavoriteFromFirestore แทน saveFavorites เพื่อประสิทธิภาพที่ดีกว่า
      await dispatch(removeFavoriteFromFirestore({
        userId: user.uid,
        favoriteId: id
      })).unwrap();
      return true;
    } catch (error) {
      console.error('Error removing favorite:', error);
      return false;
    }
  };

  const isFavorite = (recipeText) => {
    return favorites.some(fav => fav.recipe === recipeText);
  };

  const isMenuFavorite = (menuId) => {
    return favorites.some(fav => fav.menuId === menuId);
  };

  const toggleMenuFavorite = async (menuItem) => {
    if (!user) return null;
    try {
      const existingFavorite = favorites.find(fav => fav.menuId === menuItem.id);
      if (existingFavorite) {
        await removeFavoriteFn(existingFavorite.id);
        return false;
      } else {
        const newFavorite = {
          id: Date.now().toString(),
          menuId: menuItem.id,
          name: menuItem.name,
          image: menuItem.image,
          time: menuItem.time,
          savedAt: new Date().toISOString()
        };
        await addFavoriteFn(newFavorite);
        return true;
      }
    } catch (error) {
      console.error('Error toggling menu favorite:', error);
      return null;
    }
  };

  return {
    favorites: favorites || [],
    loading,
    error,
    addFavorite: addFavoriteFn,
    removeFavorite: removeFavoriteFn,
    isFavorite,
    isMenuFavorite,
    toggleMenuFavorite
  };
};

/**
 * useTheme Hook - จัดการ Theme
 */
export const useTheme = () => {
  const dispatch = useDispatch();
  const { isDarkMode, colors } = useSelector(state => state.theme);

  const toggleTheme = () => {
    dispatch(toggleThemeAction());
  };

  const setTheme = (darkMode) => {
    dispatch(setThemeAction(darkMode));
  };

  return {
    isDarkMode,
    theme: colors,
    colors,
    toggleTheme,
    setTheme
  };
};

/**
 * useReview Hook - จัดการ Reviews
 */
export const useReview = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { reviews, loading, error } = useSelector(state => state.review);

  // ไม่ใช้ real-time listener แล้ว จะ fetch ใหม่เมื่อเข้าหน้าแทน

  const fetchReviewsByRecipe = async (recipeId) => {
    try {
      const result = await dispatch(fetchReviews(recipeId)).unwrap();
      return result;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  };

  const fetchAllReviews = async () => {
    try {
      const result = await dispatch(fetchReviews()).unwrap();
      return result;
    } catch (error) {
      console.error('Error fetching all reviews:', error);
      return [];
    }
  };

  const fetchMyReviews = async () => {
    if (!user) return [];
    // Filter reviews by current user
    return reviews.filter(r => r.userId === user.uid);
  };

  const addReviewFn = async (reviewData) => {
    if (!user) throw new Error('User not authenticated');
    try {
      const result = await dispatch(addReview(reviewData)).unwrap();
      return result;
    } catch (error) {
      throw error;
    }
  };

  const deleteReviewFn = async (reviewId) => {
    if (!user) throw new Error('User not authenticated');
    try {
      await dispatch(deleteReview(reviewId)).unwrap();
      return true;
    } catch (error) {
      throw error;
    }
  };

  const calculateAverageRating = (reviewsList) => {
    if (reviewsList.length === 0) return 0;
    const sum = reviewsList.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviewsList.length).toFixed(1);
  };

  return {
    reviews: reviews || [],
    loading,
    error,
    addReview: addReviewFn,
    deleteReview: deleteReviewFn,
    fetchReviewsByRecipe,
    fetchAllReviews,
    fetchMyReviews,
    calculateAverageRating,
    clearError: () => dispatch(clearReviewError())
  };
};

/**
 * useShoppingList Hook - จัดการ Shopping List
 */
export const useShoppingList = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { lists, loading, error } = useSelector(state => state.shoppingList);

  // ลบ useEffect ออก เพราะจะใช้ useFocusEffect ใน screen แทน

  const createShoppingListFromRecipe = async (recipe) => {
    if (!user) throw new Error('User not authenticated');

    // เตรียม items จาก ingredients
    const items = recipe.ingredients.map((ing, index) => ({
      id: `${Date.now()}-${index}`,
      name: ing.name || ing,
      quantity: ing.quantity || '',
      unit: ing.unit || '',
      checked: false
    }));

    // สร้าง shopping list ใหม่
    const newList = {
      id: `list-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      recipeId: recipe.id,
      recipeName: recipe.name,
      recipeImage: typeof recipe.image === 'string' ? recipe.image : null,
      items,
      createdAt: new Date().toISOString()
    };

    // Save และ update state พร้อมกัน
    await dispatch(saveShoppingList({
      userId: user.uid,
      lists: [...lists, newList]
    })).unwrap();
  };

  const toggleItemCheck = async (listId, itemId) => {
    if (!user) throw new Error('User not authenticated');

    // คำนวณ updated lists
    const updatedLists = lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          items: list.items.map(item =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          )
        };
      }
      return list;
    });

    // Save และ update state พร้อมกัน
    await dispatch(saveShoppingList({
      userId: user.uid,
      lists: updatedLists
    })).unwrap();
  };

  const deleteShoppingListItem = async (listId, itemId) => {
    if (!user) throw new Error('User not authenticated');

    // สร้าง updated lists โดยลบ item ที่เลือก
    const updatedLists = lists.map(list => {
      if (list.id === listId) {
        const updatedItems = list.items.filter(item => item.id !== itemId);
        return { ...list, items: updatedItems };
      }
      return list;
    }).filter(list => list.items.length > 0); // ลบ list ถ้าไม่มี items

    // Save และ update state พร้อมกัน
    await dispatch(saveShoppingList({
      userId: user.uid,
      lists: updatedLists
    })).unwrap();
  };

  const deleteShoppingListFull = async (listId) => {
    if (!user) throw new Error('User not authenticated');
    const updatedLists = lists.filter(l => l.id !== listId);

    // Save และ update state พร้อมกัน
    await dispatch(saveShoppingList({
      userId: user.uid,
      lists: updatedLists
    })).unwrap();
  };

  const clearCheckedItemsFromList = async (listId) => {
    if (!user) throw new Error('User not authenticated');

    // สร้าง updated lists โดยลบ items ที่ checked
    const updatedLists = lists.map(list => {
      if (list.id === listId) {
        const updatedItems = list.items.filter(item => !item.checked);
        return { ...list, items: updatedItems };
      }
      return list;
    }).filter(list => list.items.length > 0); // ลบ list ถ้าไม่มี items

    // Save และ update state พร้อมกัน
    await dispatch(saveShoppingList({
      userId: user.uid,
      lists: updatedLists
    })).unwrap();
  };

  const fetchShoppingLists = useCallback(async () => {
    if (user) {
      await dispatch(loadShoppingList(user.uid)).unwrap();
    }
  }, [user, dispatch]);

  return {
    shoppingLists: lists || [],
    loading,
    error,
    createShoppingListFromRecipe,
    toggleItemCheck,
    deleteShoppingListItem,
    deleteShoppingListFull,
    clearCheckedItemsFromList,
    fetchShoppingLists
  };
};

/**
 * useCookingHistory Hook - จัดการ Cooking History
 */
export const useCookingHistory = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { history, loading, error } = useSelector(state => state.cookingHistory);

  useEffect(() => {
    if (user) {
      dispatch(loadCookingHistory(user.uid));
    }
  }, [user, dispatch]);

  const addCookingHistory = async (historyData) => {
    if (!user) throw new Error('User not authenticated');

    // ตรวจสอบว่ามี recipeId นี้อยู่ในประวัติแล้วหรือไม่
    const existingHistoryIndex = history.findIndex(h => h.recipeId === historyData.recipeId);

    if (existingHistoryIndex !== -1) {
      // ถ้ามีอยู่แล้ว ให้อัปเดตรายการเดิมด้วยวันที่ใหม่
      const existingHistory = history[existingHistoryIndex];
      const updatedHistoryData = {
        ...existingHistory,
        ...historyData,
        id: existingHistory.id, // ใช้ id เดิม
        cookedAt: new Date().toISOString(), // อัปเดตเป็นวันที่ใหม่
      };

      // สร้าง array ใหม่โดยอัปเดตรายการเดิม และย้ายขึ้นมาด้านบน
      const updatedHistory = [
        updatedHistoryData,
        ...history.filter(h => h.recipeId !== historyData.recipeId)
      ];

      dispatch(addCookingSession(updatedHistoryData));
      await dispatch(saveCookingHistory({
        userId: user.uid,
        history: updatedHistory
      })).unwrap();
    } else {
      // ถ้าไม่มี ให้เพิ่มใหม่
      const completedHistoryData = {
        id: historyData.id || `history-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        cookedAt: historyData.cookedAt || new Date().toISOString(),
        ...historyData,
      };

      dispatch(addCookingSession(completedHistoryData));
      await dispatch(saveCookingHistory({
        userId: user.uid,
        history: [completedHistoryData, ...history]
      })).unwrap();
    }
  };

  const updateCookingStatus = async (historyId, status, note) => {
    // Update in local state
    const updated = history.map(h =>
      h.id === historyId ? { ...h, status, note } : h
    );
    await dispatch(saveCookingHistory({
      userId: user.uid,
      history: updated
    })).unwrap();
  };

  const addPhotoToHistory = async (historyId, photoUri) => {
    // For simplicity, this would need file upload logic
    console.log('addPhotoToHistory', historyId, photoUri);
  };

  const deleteHistory = async (historyId) => {
    if (!user) throw new Error('User not authenticated');
    dispatch(removeCookingSession(historyId));
    await dispatch(saveCookingHistory({
      userId: user.uid,
      history: history.filter(h => h.id !== historyId)
    })).unwrap();
  };

  const getCookCountByRecipe = (recipeId) => {
    return history.filter(h => h.recipeId === recipeId).length;
  };

  const fetchHistory = async () => {
    if (user) {
      await dispatch(loadCookingHistory(user.uid)).unwrap();
    }
  };

  return {
    history: history || [],
    loading,
    error,
    addCookingHistory,
    updateCookingStatus,
    addPhotoToHistory,
    deleteHistory,
    fetchHistory,
    getCookCountByRecipe
  };
};

/**
 * useCollection Hook - จัดการ Collections
 */
export const useCollection = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { collections, loading, error } = useSelector(state => state.collection);

  useEffect(() => {
    if (user) {
      dispatch(loadCollections(user.uid));
    }
  }, [user, dispatch]);

  const createCollection = async (name, description = '', color = '#7F00FF') => {
    if (!user) throw new Error('User not authenticated');
    const newCollection = {
      id: Date.now().toString(),
      name,
      description,
      color,
      createdAt: new Date().toISOString(),
      recipes: []
    };
    dispatch(addCollection(newCollection));
    await dispatch(saveCollections({
      userId: user.uid,
      collections: [...collections, newCollection]
    })).unwrap();
    return newCollection;
  };

  const addRecipeToCollectionFn = async (collectionId, recipe) => {
    if (!user) throw new Error('User not authenticated');

    // อัปเดต collection ที่เลือก
    const updatedCollections = collections.map(col => {
      if (col.id === collectionId) {
        // ตรวจสอบว่ามี recipe นี้แล้วหรือยัง
        const exists = col.recipes.find(r => r.id === recipe.id);
        if (!exists) {
          return { ...col, recipes: [...col.recipes, recipe] };
        }
      }
      return col;
    });

    dispatch(addRecipeToCollection({ collectionId, recipe }));
    await dispatch(saveCollections({
      userId: user.uid,
      collections: updatedCollections
    })).unwrap();
  };

  const removeRecipeFromCollectionFn = async (collectionId, recipeId) => {
    if (!user) throw new Error('User not authenticated');

    const updatedCollections = collections.map(col => {
      if (col.id === collectionId) {
        return { ...col, recipes: col.recipes.filter(r => r.id !== recipeId) };
      }
      return col;
    });

    dispatch(removeRecipeFromCollection({ collectionId, recipeId }));
    await dispatch(saveCollections({
      userId: user.uid,
      collections: updatedCollections
    })).unwrap();
  };

  const updateCollectionFn = async (collectionId, name, description, color) => {
    if (!user) throw new Error('User not authenticated');

    const updatedCollections = collections.map(col => {
      if (col.id === collectionId) {
        return { ...col, name, description, color };
      }
      return col;
    });

    dispatch(updateCollectionAction({
      id: collectionId,
      name,
      description,
      color
    }));
    await dispatch(saveCollections({
      userId: user.uid,
      collections: updatedCollections
    })).unwrap();
  };

  const deleteCollectionFn = async (collectionId) => {
    if (!user) throw new Error('User not authenticated');
    dispatch(deleteCollectionAction(collectionId));
    await dispatch(saveCollections({
      userId: user.uid,
      collections: collections.filter(c => c.id !== collectionId)
    })).unwrap();
  };

  const isRecipeInCollection = (collectionId, recipeId) => {
    const col = collections.find(c => c.id === collectionId);
    return col?.recipes?.some(r => r.id === recipeId) || false;
  };

  const fetchCollections = useCallback(async () => {
    if (user) {
      await dispatch(loadCollections(user.uid)).unwrap();
    }
  }, [user, dispatch]);

  return {
    collections: collections || [],
    loading,
    error,
    createCollection,
    addRecipeToCollection: addRecipeToCollectionFn,
    removeRecipeFromCollection: removeRecipeFromCollectionFn,
    updateCollection: updateCollectionFn,
    deleteCollection: deleteCollectionFn,
    fetchCollections,
    isRecipeInCollection
  };
};

/**
 * useNutrition Hook - จัดการข้อมูลโภชนาการ (shared across all users via Firestore)
 */
export const useNutrition = () => {
  const dispatch = useDispatch();
  const { nutritionData, loading, error } = useSelector(state => state.nutrition);

  const getNutritionForRecipe = async (recipeId, recipeName, ingredients = [], servings = 1) => {
    // ตรวจสอบว่ามีข้อมูลใน Redux state แล้วหรือไม่
    if (nutritionData[recipeId]) {
      return nutritionData[recipeId];
    }

    try {
      // ลองโหลดจาก Firestore ก่อน
      const firestoreData = await dispatch(loadNutritionData(recipeId)).unwrap();

      if (firestoreData && firestoreData.recipeId) {
        // ถ้ามีข้อมูลใน Firestore แล้ว ใช้เลย ไม่ต้องเรียก Gemini API
        return firestoreData;
      }

      // ถ้าไม่มีใน Firestore ให้ดึงจาก Gemini API
      const nutritionInfo = await getNutritionInfo(recipeName, ingredients, servings);

      // บันทึกลง Firestore เพื่อให้ user คนอื่นใช้ได้
      await dispatch(saveNutritionData({
        recipeId,
        nutritionInfo
      })).unwrap();

      return nutritionInfo;
    } catch (error) {
      console.error('Error getting nutrition info:', error);
      throw error;
    }
  };

  const updateNutritionInfo = async (recipeId, nutritionInfo) => {
    try {
      // อัปเดตใน Redux state
      dispatch(addNutritionInfo({ recipeId, nutritionInfo }));

      // บันทึกลง Firestore
      await dispatch(saveNutritionData({
        recipeId,
        nutritionInfo
      })).unwrap();
    } catch (error) {
      console.error('Error updating nutrition info:', error);
      throw error;
    }
  };

  return {
    nutritionData: nutritionData || {},
    loading,
    error,
    getNutritionForRecipe,
    updateNutritionInfo,
    clearError: () => dispatch(clearNutritionError())
  };
};

// Export all hooks
export default {
  useAuth,
  useRecipe,
  useFavorite,
  useTheme,
  useReview,
  useShoppingList,
  useCookingHistory,
  useCollection,
  useNutrition
};
