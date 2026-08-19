/**
 * Utility functions for scaling ingredient amounts based on servings
 */

/**
 * Parse a number from amount string
 * Examples: "200 กรัม" -> 200, "1/2 ช้อนชา" -> 0.5, "2-3 ช้อนโต๊ะ" -> 2.5 (average)
 * @param {string} amountString - The amount string to parse
 * @returns {number|null} - The parsed number or null if can't parse
 */
export const parseAmount = (amountString) => {
  if (!amountString || typeof amountString !== 'string') {
    return null;
  }

  // Remove extra spaces
  const cleaned = amountString.trim();

  // Handle fractions like "1/2"
  const fractionMatch = cleaned.match(/^(\d+)\/(\d+)/);
  if (fractionMatch) {
    return parseFloat(fractionMatch[1]) / parseFloat(fractionMatch[2]);
  }

  // Handle mixed numbers like "1 1/2"
  const mixedMatch = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)/);
  if (mixedMatch) {
    return parseFloat(mixedMatch[1]) + (parseFloat(mixedMatch[2]) / parseFloat(mixedMatch[3]));
  }

  // Handle ranges like "2-3" or "2–3" (take average)
  const rangeMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    return (parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2;
  }

  // Handle regular numbers (including decimals)
  const numberMatch = cleaned.match(/^(\d+(?:\.\d+)?)/);
  if (numberMatch) {
    return parseFloat(numberMatch[1]);
  }

  return null;
};

/**
 * Extract unit from amount string
 * Examples: "200 กรัม" -> "กรัม", "1/2 ช้อนชา" -> "ช้อนชา"
 * @param {string} amountString - The amount string
 * @returns {string} - The unit part
 */
export const extractUnit = (amountString) => {
  if (!amountString || typeof amountString !== 'string') {
    return '';
  }

  // Remove numbers, fractions, and ranges from the beginning
  const unit = amountString
    .replace(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/, '') // ranges
    .replace(/^\d+\s+\d+\/\d+/, '') // mixed fractions
    .replace(/^\d+\/\d+/, '') // fractions
    .replace(/^\d+(?:\.\d+)?/, '') // regular numbers
    .trim();

  return unit;
};

/**
 * Format a number to string with appropriate decimal places
 * @param {number} num - Number to format
 * @returns {string} - Formatted number string
 */
const formatNumber = (num) => {
  // Check if it's close to a fraction
  const fractions = [
    { value: 0.25, text: '1/4' },
    { value: 0.33, text: '1/3' },
    { value: 0.5, text: '1/2' },
    { value: 0.67, text: '2/3' },
    { value: 0.75, text: '3/4' }
  ];

  const decimalPart = num - Math.floor(num);
  for (let frac of fractions) {
    if (Math.abs(decimalPart - frac.value) < 0.05) {
      const wholePart = Math.floor(num);
      return wholePart > 0 ? `${wholePart} ${frac.text}` : frac.text;
    }
  }

  // Otherwise use regular decimal formatting
  if (num % 1 === 0) {
    return num.toString();
  } else if (num < 10) {
    return num.toFixed(1);
  } else {
    return Math.round(num).toString();
  }
};

/**
 * Scale an ingredient amount based on servings multiplier
 * @param {string} amountString - Original amount string
 * @param {number} multiplier - Multiplier for scaling (newServings / originalServings)
 * @returns {string} - Scaled amount string
 */
export const scaleIngredientAmount = (amountString, multiplier) => {
  if (!amountString || typeof amountString !== 'string') {
    return amountString || '';
  }

  const amount = parseAmount(amountString);
  const unit = extractUnit(amountString);

  // If we can't parse a number, return original
  if (amount === null) {
    return amountString;
  }

  // Calculate new amount
  const newAmount = amount * multiplier;

  // Format and return with unit
  return `${formatNumber(newAmount)} ${unit}`.trim();
};

/**
 * Parse servings from string
 * Examples: "4 ที่" -> 4, "2-3 คน" -> 2.5
 * @param {string} servingsString - The servings string
 * @returns {number} - Parsed servings number, defaults to 4 if can't parse
 */
export const parseServings = (servingsString) => {
  if (!servingsString || typeof servingsString !== 'string') {
    return 4; // default
  }

  const number = parseAmount(servingsString);
  return number !== null ? number : 4;
};

/**
 * Scale all ingredients in an array
 * @param {Array} ingredients - Array of ingredients with {name, amount}
 * @param {number} originalServings - Original number of servings
 * @param {number} newServings - New number of servings
 * @returns {Array} - Scaled ingredients array
 */
export const scaleIngredients = (ingredients, originalServings, newServings) => {
  if (!ingredients || !Array.isArray(ingredients)) {
    return ingredients;
  }

  const multiplier = newServings / originalServings;

  return ingredients.map(ingredient => ({
    ...ingredient,
    amount: scaleIngredientAmount(ingredient.amount, multiplier)
  }));
};
