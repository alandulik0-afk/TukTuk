import {
  ActivityLevel,
  AdaptedIngredient,
  AllergenId,
  DayName,
  DayPlan,
  GoalType,
  MealType,
  NutritionTargets,
  PlannedMeal,
  Recipe,
  ShoppingListItem,
  SwedishStoreId,
  UserProfile,
  WeeklyMenu,
} from '../types';
import { RECIPES, RECIPE_BY_ID } from '../data/recipes';
import { getCheapestSelectedStore, getStoreChainKey, STORE_BY_ID } from '../data/stores';

export const ACTIVITY_OPTIONS: {
  id: ActivityLevel;
  label: string;
  description: string;
  multiplier: number;
}[] = [
  {
    id: 'stillasittande',
    label: 'Stillasittande',
    description: 'Kontorsjobb och lite eller ingen träning',
    multiplier: 1.2,
  },
  {
    id: 'latt',
    label: 'Lätt aktiv',
    description: 'Lätt träning eller promenader 1–3 ggr/vecka',
    multiplier: 1.375,
  },
  {
    id: 'mattlig',
    label: 'Måttligt aktiv',
    description: 'Träning 3–5 dagar i veckan',
    multiplier: 1.55,
  },
  {
    id: 'mycket',
    label: 'Mycket aktiv',
    description: 'Hård träning 6–7 dagar i veckan',
    multiplier: 1.725,
  },
  {
    id: 'extra',
    label: 'Extra aktiv',
    description: 'Fysiskt krävande arbete eller dubbla pass',
    multiplier: 1.9,
  },
];

export const GOAL_OPTIONS: {
  id: GoalType;
  label: string;
  shortDesc: string;
  delta: number;
  proteinRatio: number;
  carbRatio: number;
  fatRatio: number;
}[] = [
  {
    id: 'hall_vikten',
    label: 'Hålla vikten',
    shortDesc: 'Energibalans (±0 kcal) så du varken går upp eller ner.',
    delta: 0,
    proteinRatio: 0.25,
    carbRatio: 0.45,
    fatRatio: 0.3,
  },
  {
    id: 'strikt_balans',
    label: 'Extra mättande balans',
    shortDesc: 'Energibalans (±0 kcal) med extra protein & fiber mot småätande.',
    delta: -50,
    proteinRatio: 0.3,
    carbRatio: 0.4,
    fatRatio: 0.3,
  },
  {
    id: 'latt_underskott',
    label: 'Lätt marginal',
    shortDesc: 'Försiktigt underskott (-250 kcal) med god marginal under behovet.',
    delta: -250,
    proteinRatio: 0.28,
    carbRatio: 0.42,
    fatRatio: 0.3,
  },
];

export const DAY_NAMES: DayName[] = [
  'Måndag',
  'Tisdag',
  'Onsdag',
  'Torsdag',
  'Fredag',
  'Lördag',
  'Söndag',
];

export const MEAL_TYPE_LABEL: Record<MealType, string> = {
  frukost: 'Frukost',
  lunch: 'Lunch',
  middag: 'Middag',
  mellanmal: 'Mellanmål',
};

export const AISLE_ORDER = [
  'Frukt & grönt',
  'Kött, fågel & fisk',
  'Mejeri, ost & ägg',
  'Vegetariskt & baljväxter',
  'Bröd, gryn & pasta',
  'Skafferi & kryddor',
  'Frys',
] as const;

export function calculateNutrition(profile: UserProfile): NutritionTargets {
  const safeWeight = Math.max(35, Math.min(250, Number(profile.weightKg) || 70));
  const rawHeight = Number(profile.heightCm);
  const safeHeight = Number.isFinite(rawHeight)
    ? Math.max(0, Math.min(200, rawHeight))
    : 170;
  const rawAge = Number(profile.age);
  const safeAge = Number.isFinite(rawAge) ? Math.max(0, Math.min(100, rawAge)) : 32;

  // Mifflin-St Jeor equation
  const base = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge;
  const bmr = Math.round(profile.gender === 'man' ? base + 5 : base - 161);

  const activityObj =
    ACTIVITY_OPTIONS.find((a) => a.id === profile.activity) ?? ACTIVITY_OPTIONS[1];
  const tdee = Math.round(bmr * activityObj.multiplier);

  const goalObj = GOAL_OPTIONS.find((g) => g.id === profile.goal) ?? GOAL_OPTIONS[0];
  const minSafe =
    safeAge < 18 ? 600 : profile.gender === 'man' ? 1500 : 1250;
  const targetCalories = Math.max(minSafe, Math.round((tdee + goalObj.delta) / 10) * 10);

  const heightMeters = safeHeight / 100;
  const bmi =
    heightMeters > 0
      ? Number((safeWeight / (heightMeters * heightMeters)).toFixed(1))
      : 0;
  let bmiCategory = 'Normalvikt';
  if (heightMeters === 0) bmiCategory = 'Ange längd över 0 cm';
  else if (safeAge < 18) bmiCategory = 'Riktmärke för vuxna';
  else if (bmi < 18.5) bmiCategory = 'Undervikt';
  else if (bmi >= 25 && bmi < 30) bmiCategory = 'Lätt övervikt';
  else if (bmi >= 30) bmiCategory = 'Fetma';

  const proteinGrams = Math.round((targetCalories * goalObj.proteinRatio) / 4);
  const carbsGrams = Math.round((targetCalories * goalObj.carbRatio) / 4);
  const fatGrams = Math.round((targetCalories * goalObj.fatRatio) / 9);
  const fiberGrams = Math.round((targetCalories / 1000) * 14);

  return {
    bmr,
    tdee,
    targetCalories,
    deltaCalories: targetCalories - tdee,
    bmi,
    bmiCategory,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    mealTargets: {
      frukost: Math.round(targetCalories * 0.22),
      lunch: Math.round(targetCalories * 0.31),
      middag: Math.round(targetCalories * 0.33),
      mellanmal: Math.round(targetCalories * 0.14),
    },
  };
}

export function formatSvNumber(value: number, maxDecimals = 0): string {
  return new Intl.NumberFormat('sv-SE', {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  }).format(value);
}

/**
 * Check if a recipe is safe for the user's allergies, custom excluded words, and diet.
 */
export function isRecipeSafe(recipe: Recipe, profile: UserProfile): boolean {
  // Diet check
  if (profile.diet !== 'allt' && !recipe.dietTags.includes(profile.diet)) {
    return false;
  }

  // Hard allergen check (cannot be swapped away)
  for (const allergen of profile.allergies) {
    if (recipe.hardAllergens.includes(allergen)) {
      return false;
    }
  }

  // Check each ingredient: if it has an allergen not covered by a swap, exclude
  for (const ing of recipe.ingredients) {
    if (!ing.allergens || ing.allergens.length === 0) continue;
    const hitAllergens = ing.allergens.filter((a) => profile.allergies.includes(a));
    if (hitAllergens.length === 0) continue;

    // Must have a swap that avoids ALL hit allergens
    const hasValidSwap = (ing.swaps ?? []).some((swap) => {
      // Check if swap addresses the hit allergen(s) and doesn't introduce another user allergen
      const coversHit = hitAllergens.every((a) => swap.forAllergens.includes(a));
      return coversHit;
    });

    if (!hasValidSwap) {
      // Special check: if ingredient has ['laktos', 'mjolkprotein'] and user only has 'laktos',
      // a swap with forAllergens: ['laktos'] is enough!
      const singleMatches = hitAllergens.every((ha) =>
        (ing.swaps ?? []).some((swap) => swap.forAllergens.includes(ha))
      );
      if (!singleMatches) {
        return false;
      }
    }
  }

  // Custom excluded words check (case-insensitive substring match against ingredient names & title)
  if (profile.customExcluded.length > 0) {
    const titleLower = recipe.title.toLowerCase();
    for (const rawWord of profile.customExcluded) {
      const word = rawWord.trim().toLowerCase();
      if (!word) continue;
      if (titleLower.includes(word)) return false;
      const matchesIng = recipe.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(word)
      );
      if (matchesIng) return false;
    }
  }

  return true;
}

/**
 * Returns adapted ingredients with allergen substitutions, store product hints, and portion scaling.
 */
export function adaptRecipeIngredients(
  recipe: Recipe,
  profile: UserProfile,
  portionScale = 1
): { ingredients: AdaptedIngredient[]; swapNotes: string[] } {
  const swapNotes: string[] = [];
  const chainKeys = profile.stores.map(getStoreChainKey);

  const ingredients: AdaptedIngredient[] = recipe.ingredients.map((ing) => {
    let displayName = ing.name.trim();
    let swapNote: string | undefined;

    if (ing.allergens && ing.swaps && profile.allergies.length > 0) {
      const hitAllergens = ing.allergens.filter((a) => profile.allergies.includes(a));
      if (hitAllergens.length > 0) {
        // Prioritize broader swap (e.g. mjolkprotein before laktos)
        const matchingSwap =
          ing.swaps.find((s) => hitAllergens.every((a) => s.forAllergens.includes(a))) ||
          ing.swaps.find((s) => s.forAllergens.includes('mjolkprotein') && hitAllergens.includes('mjolkprotein')) ||
          ing.swaps.find((s) => s.forAllergens.some((a) => hitAllergens.includes(a)));

        if (matchingSwap) {
          displayName = matchingSwap.replacementName;
          swapNote = matchingSwap.note;
          if (!swapNotes.includes(matchingSwap.note)) {
            swapNotes.push(matchingSwap.note);
          }
        }
      }
    }

    // Store-specific tip matching one of the user's selected Swedish stores
    let matchedStoreTip: string | undefined;
    if (ing.storeTip) {
      for (const ck of chainKeys) {
        if (ing.storeTip[ck]) {
          matchedStoreTip = ing.storeTip[ck];
          break;
        }
      }
    }

    const rawScaled = ing.amount * portionScale;
    const scaledAmount =
      ing.unit === 'st' || ing.unit === 'skiva' || ing.unit === 'skivor'
        ? Math.max(0.5, Math.round(rawScaled * 2) / 2)
        : rawScaled >= 50
          ? Math.round(rawScaled / 5) * 5
          : Math.round(rawScaled * 10) / 10;

    return {
      ...ing,
      scaledAmount,
      displayName,
      swapNote,
      matchedStoreTip,
    };
  });

  return { ingredients, swapNotes };
}

export function getStoreAvailabilityScore(
  recipe: Recipe,
  selectedStores: SwedishStoreId[]
): { matchedCount: number; isFullyAvailable: boolean; label: string } {
  if (selectedStores.length === 0) {
    return {
      matchedCount: 0,
      isFullyAvailable: true,
      label: 'Finns i svenska stormarknader',
    };
  }
  const matched = selectedStores.filter((id) => recipe.preferredStores.includes(id));
  if (matched.length === selectedStores.length) {
    return {
      matchedCount: matched.length,
      isFullyAvailable: true,
      label: `Allt finns hos ${STORE_BY_ID[matched[0]].chain}`,
    };
  }
  if (matched.length > 0) {
    return {
      matchedCount: matched.length,
      isFullyAvailable: true,
      label: `Finns hos ${STORE_BY_ID[matched[0]].name}`,
    };
  }
  return {
    matchedCount: 0,
    isFullyAvailable: false,
    label: 'Kräver större svensk butik',
  };
}

export function computePortionScale(recipe: Recipe, targetMealCalories: number): number {
  const raw = targetMealCalories / recipe.baseCalories;
  // Clamp to sensible serving sizes (0.65x – 1.85x) so recipes remain practical
  const clamped = Math.max(0.65, Math.min(1.85, raw));
  return Math.round(clamped * 20) / 20; // round to nearest 0.05
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function estimateRecipeCostSek(
  recipe: Recipe,
  portionScale: number,
  selectedStores: SwedishStoreId[]
): number {
  const cheapest = getCheapestSelectedStore(selectedStores);
  const baseCost = recipe.ingredients.reduce(
    (sum, ing) => sum + ing.approxPriceSek,
    0
  );
  return Math.round(baseCost * portionScale * cheapest.priceMultiplier);
}

export function estimateMenuCostSek(
  menu: WeeklyMenu,
  profile: UserProfile
): number {
  let total = 0;
  for (const day of menu.days) {
    for (const meal of day.meals) {
      const r = RECIPE_BY_ID[meal.recipeId];
      if (!r) continue;
      total += estimateRecipeCostSek(r, meal.portionScale, profile.stores);
    }
  }
  return Math.round(total);
}

export function generateWeeklyMenu(
  profile: UserProfile,
  seed = Date.now()
): WeeklyMenu {
  const targets = calculateNutrition(profile);
  const mealTypes: MealType[] = ['frukost', 'lunch', 'middag', 'mellanmal'];
  const budget = Math.max(0, Number(profile.weeklyBudgetSek) || 0);
  const budgetTight = budget > 0 && budget <= 1150;
  const budgetShare: Record<MealType, number> = {
    frukost: 0.18,
    lunch: 0.32,
    middag: 0.38,
    mellanmal: 0.12,
  };

  const safeByType: Record<MealType, Recipe[]> = {
    frukost: [],
    lunch: [],
    middag: [],
    mellanmal: [],
  };

  for (const type of mealTypes) {
    const candidates = RECIPES.filter((r) => r.mealType === type && isRecipeSafe(r, profile));
    const mealDailyBudget = budget > 0 ? (budget / 7) * budgetShare[type] : Infinity;

    const scored = candidates.map((r) => {
      const scale = computePortionScale(r, targets.mealTargets[type]);
      const estCost = estimateRecipeCostSek(r, scale, profile.stores);
      const storeScore = getStoreAvailabilityScore(r, profile.stores).matchedCount;
      // Reward cheaper options when user has a lower budget
      const fitsBudget = estCost <= mealDailyBudget * 1.15;
      const costRank = budgetTight ? (fitsBudget ? 2 : 0) - estCost / 100 : 0;
      return {
        recipe: r,
        score: storeScore * 0.5 + costRank,
        estCost,
      };
    });

    const shuffled = seededShuffle(scored, seed + type.length * 131);
    if (budget > 0 && budget <= 900) {
      // Strongly prioritize the cheapest recipes for tight budgets
      shuffled.sort((a, b) => a.estCost - b.estCost);
      // Keep light variety by rotating within the cheapest options
      safeByType[type] = shuffled.map((s) => s.recipe);
    } else {
      shuffled.sort((a, b) => b.score - a.score);
      safeByType[type] = shuffled.map((s) => s.recipe);
    }
  }

  const days: DayPlan[] = DAY_NAMES.map((day, dayIndex) => {
    const meals: PlannedMeal[] = mealTypes.map((type) => {
      const pool = safeByType[type];
      if (pool.length === 0) {
        return {
          mealType: type,
          recipeId: '',
          portionScale: 1,
        };
      }
      // On very tight budgets, cycle among the cheapest half of safe recipes
      const activePool =
        budget > 0 && budget <= 750 && pool.length >= 3
          ? pool.slice(0, Math.max(3, Math.ceil(pool.length * 0.55)))
          : pool;
      const recipe = activePool[dayIndex % activePool.length];
      const portionScale = computePortionScale(recipe, targets.mealTargets[type]);
      return {
        mealType: type,
        recipeId: recipe.id,
        portionScale,
      };
    });

    // Fine-tune dinner scale slightly if daily total drifts more than 35 kcal
    const currentTotal = meals.reduce((sum, m) => {
      const r = RECIPE_BY_ID[m.recipeId];
      return sum + (r ? r.baseCalories * m.portionScale : 0);
    }, 0);
    const diff = targets.targetCalories - currentTotal;
    const dinner = meals.find((m) => m.mealType === 'middag' && m.recipeId);
    if (dinner && Math.abs(diff) > 35) {
      const dr = RECIPE_BY_ID[dinner.recipeId];
      if (dr) {
        const adjusted = dinner.portionScale + diff / dr.baseCalories;
        dinner.portionScale = Math.round(Math.max(0.65, Math.min(1.9, adjusted)) * 20) / 20;
      }
    }

    return { day, meals };
  });

  return {
    createdAt: new Date().toISOString(),
    targetCalories: targets.targetCalories,
    days,
  };
}

export function swapSingleMeal(
  menu: WeeklyMenu,
  dayIndex: number,
  mealType: MealType,
  profile: UserProfile
): WeeklyMenu {
  const targets = calculateNutrition(profile);
  const currentDay = menu.days[dayIndex];
  const currentMeal = currentDay.meals.find((m) => m.mealType === mealType);
  if (!currentMeal) return menu;

  const candidates = RECIPES.filter(
    (r) => r.mealType === mealType && isRecipeSafe(r, profile) && r.id !== currentMeal.recipeId
  );

  if (candidates.length === 0) return menu;

  // Prefer one not used on adjacent days; favor affordable recipes if budget is tight
  const prevId = dayIndex > 0 ? menu.days[dayIndex - 1].meals.find((m) => m.mealType === mealType)?.recipeId : null;
  const nextId = dayIndex < 6 ? menu.days[dayIndex + 1].meals.find((m) => m.mealType === mealType)?.recipeId : null;
  const nonAdjacent = candidates.filter((c) => c.id !== prevId && c.id !== nextId);
  let pool = nonAdjacent.length > 0 ? nonAdjacent : candidates;

  if (profile.weeklyBudgetSek > 0 && profile.weeklyBudgetSek <= 950 && pool.length > 2) {
    pool = [...pool]
      .sort(
        (a, b) =>
          estimateRecipeCostSek(a, 1, profile.stores) -
          estimateRecipeCostSek(b, 1, profile.stores)
      )
      .slice(0, Math.ceil(pool.length * 0.65));
  }

  const pick = pool[Math.floor(Math.random() * pool.length)];

  const newScale = computePortionScale(pick, targets.mealTargets[mealType]);
  const updatedDays = menu.days.map((d, idx) => {
    if (idx !== dayIndex) return d;
    return {
      ...d,
      meals: d.meals.map((m) =>
        m.mealType === mealType ? { mealType, recipeId: pick.id, portionScale: newScale } : m
      ),
    };
  });

  return { ...menu, days: updatedDays };
}

export function getDayTotals(day: DayPlan) {
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let fiber = 0;

  for (const meal of day.meals) {
    const recipe = RECIPE_BY_ID[meal.recipeId];
    if (!recipe) continue;
    calories += recipe.baseCalories * meal.portionScale;
    protein += recipe.protein * meal.portionScale;
    carbs += recipe.carbs * meal.portionScale;
    fat += recipe.fat * meal.portionScale;
    fiber += recipe.fiber * meal.portionScale;
  }

  return {
    calories: Math.round(calories),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    fiber: Math.round(fiber),
  };
}

export function buildShoppingList(
  menu: WeeklyMenu,
  profile: UserProfile,
  selectedDayIndex: number | 'all'
): { items: ShoppingListItem[]; estimatedTotalSek: number } {
  const daysToAggregate =
    selectedDayIndex === 'all' ? menu.days : [menu.days[selectedDayIndex]];
  const map = new Map<string, ShoppingListItem>();
  const cheapestStore = getCheapestSelectedStore(profile.stores);

  for (const day of daysToAggregate) {
    for (const meal of day.meals) {
      const recipe = RECIPE_BY_ID[meal.recipeId];
      if (!recipe) continue;
      const { ingredients } = adaptRecipeIngredients(recipe, profile, meal.portionScale);

      for (const ing of ingredients) {
        const normalizedName = ing.displayName.toLowerCase().trim();
        const key = `${normalizedName}__${ing.unit}`;
        const existing = map.get(key);
        const scaledPrice = ing.approxPriceSek * meal.portionScale * cheapestStore.priceMultiplier;

        if (existing) {
          existing.totalAmount += ing.scaledAmount;
          existing.approxPriceSek += scaledPrice;
          if (!existing.recipes.includes(recipe.title)) {
            existing.recipes.push(recipe.title);
          }
        } else {
          map.set(key, {
            key,
            name: ing.displayName,
            totalAmount: ing.scaledAmount,
            unit: ing.unit,
            aisle: ing.aisle,
            approxPriceSek: scaledPrice,
            swapNote: ing.swapNote,
            storeTip: ing.matchedStoreTip,
            recipes: [recipe.title],
          });
        }
      }
    }
  }

  const items = Array.from(map.values()).map((item) => ({
    ...item,
    totalAmount:
      item.unit === 'st' || item.unit === 'skiva' || item.unit === 'skivor'
        ? Math.ceil(item.totalAmount)
        : Math.round(item.totalAmount),
    approxPriceSek: Math.round(item.approxPriceSek),
  }));

  items.sort((a, b) => {
    const aisleDiff = AISLE_ORDER.indexOf(a.aisle) - AISLE_ORDER.indexOf(b.aisle);
    if (aisleDiff !== 0) return aisleDiff;
    return a.name.localeCompare(b.name, 'sv');
  });

  const estimatedTotalSek = items.reduce((sum, item) => sum + item.approxPriceSek, 0);
  return { items, estimatedTotalSek };
}

export function countSafeRecipes(profile: UserProfile): Record<MealType, number> {
  const counts: Record<MealType, number> = {
    frukost: 0,
    lunch: 0,
    middag: 0,
    mellanmal: 0,
  };
  for (const r of RECIPES) {
    if (isRecipeSafe(r, profile)) {
      counts[r.mealType]++;
    }
  }
  return counts;
}

export function getRecipeSafeAllergensRemoved(recipe: Recipe, profile: UserProfile): AllergenId[] {
  const adapted = new Set<AllergenId>();
  for (const ing of recipe.ingredients) {
    if (!ing.allergens) continue;
    for (const a of ing.allergens) {
      if (profile.allergies.includes(a)) {
        adapted.add(a);
      }
    }
  }
  return Array.from(adapted);
}
