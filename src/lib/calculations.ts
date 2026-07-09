import { FitnessGoal, ActivityLevel } from './types';

export function calculateBMR(weight: number, height: number, age: number, gender: 'male' | 'female') {
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  return 10 * weight + 6.25 * height - 5 * age - 161;
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel) {
  const multipliers = {
    sedentary: 1.2,
    moderate: 1.55,
    active: 1.725
  };
  return Math.round(bmr * multipliers[activityLevel]);
}

export function getRecommendedCalories(tdee: number, goal: FitnessGoal) {
  let targetCalories = tdee;
  
  if (goal === 'fat_loss') targetCalories -= 500;
  else if (goal === 'lean_bulk') targetCalories += 250;
  else if (goal === 'muscle_gain') targetCalories += 500;

  return Math.max(1200, targetCalories); // Health safety floor
}

export function calculateMacrosFromCalories(calories: number, weight: number) {
  // Protein: 2.0g per kg
  const proteinGrams = Math.round(weight * 2.0);
  const proteinCalories = proteinGrams * 4;

  // Fat: 25% of total calories
  const fatCalories = calories * 0.25;
  const fatGrams = Math.round(fatCalories / 9);

  // Carbs: Remainder
  const carbCalories = Math.max(0, calories - proteinCalories - fatCalories);
  const carbGrams = Math.round(carbCalories / 4);

  // Fiber: ~14g per 1000kcal (standard health guideline)
  const fiberGrams = Math.round((calories / 1000) * 14);

  // Sugar: < 10% of total calories
  const sugarGrams = Math.round((calories * 0.10) / 4);

  // Sodium: < 2300mg (standard guideline)
  const sodiumMg = 2300;

  // Cholesterol: < 300mg
  const cholesterolMg = 300;

  return {
    calories: Math.round(calories),
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
    fiber: fiberGrams,
    sugar: sugarGrams,
    sodium: sodiumMg,
    cholesterol: cholesterolMg
  };
}
