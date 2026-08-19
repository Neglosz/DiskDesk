/**
 * Utility functions for rating and review calculations
 */

/**
 * Calculate average rating for a specific recipe
 * @param {string} recipeId - Recipe ID
 * @param {Array} allReviews - Array of all reviews
 * @returns {Object} { average, count }
 */
export const calculateAverageRating = (recipeId, allReviews) => {
  if (!allReviews || allReviews.length === 0) {
    return { average: 0, count: 0 };
  }

  const recipeReviews = allReviews.filter(review => review.recipeId === recipeId);

  if (recipeReviews.length === 0) {
    return { average: 0, count: 0 };
  }

  const sum = recipeReviews.reduce((acc, review) => acc + (review.rating || 0), 0);
  const average = sum / recipeReviews.length;

  return {
    average: parseFloat(average.toFixed(1)), // ทศนิยม 1 ตำแหน่ง
    count: recipeReviews.length,
  };
};

/**
 * Get rating statistics for multiple recipes
 * @param {Array} recipes - Array of recipe objects
 * @param {Array} allReviews - Array of all reviews
 * @returns {Object} Map of recipeId to rating stats
 */
export const getRatingStats = (recipes, allReviews) => {
  const stats = {};

  recipes.forEach(recipe => {
    stats[recipe.id] = calculateAverageRating(recipe.id, allReviews);
  });

  return stats;
};

/**
 * Sort recipes by rating (highest first)
 * @param {Array} recipes - Array of recipes
 * @param {Object} ratingStats - Rating statistics object
 * @returns {Array} Sorted recipes
 */
export const sortByRating = (recipes, ratingStats) => {
  return [...recipes].sort((a, b) => {
    const ratingA = ratingStats[a.id]?.average || 0;
    const ratingB = ratingStats[b.id]?.average || 0;

    // Sort by average rating (desc)
    if (ratingB !== ratingA) {
      return ratingB - ratingA;
    }

    // If same rating, sort by review count (desc)
    const countA = ratingStats[a.id]?.count || 0;
    const countB = ratingStats[b.id]?.count || 0;
    return countB - countA;
  });
};

/**
 * Sort recipes by popularity (review count)
 * @param {Array} recipes - Array of recipes
 * @param {Object} ratingStats - Rating statistics object
 * @returns {Array} Sorted recipes
 */
export const sortByPopularity = (recipes, ratingStats) => {
  return [...recipes].sort((a, b) => {
    const countA = ratingStats[a.id]?.count || 0;
    const countB = ratingStats[b.id]?.count || 0;

    // Sort by review count (desc)
    if (countB !== countA) {
      return countB - countA;
    }

    // If same count, sort by rating (desc)
    const ratingA = ratingStats[a.id]?.average || 0;
    const ratingB = ratingStats[b.id]?.average || 0;
    return ratingB - ratingA;
  });
};

/**
 * Format rating display
 * @param {number} rating - Average rating
 * @param {number} count - Review count
 * @returns {string} Formatted string
 */
export const formatRating = (rating, count) => {
  if (count === 0) {
    return 'ยังไม่มีรีวิว';
  }
  return `${rating.toFixed(1)} (${count})`;
};
