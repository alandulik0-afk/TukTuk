export type Gender = 'kvinna' | 'man';

export type ActivityLevel =
  | 'stillasittande'
  | 'latt'
  | 'mattlig'
  | 'mycket'
  | 'extra';

export type GoalType =
  | 'hall_vikten'
  | 'strikt_balans'
  | 'latt_underskott';

export type DietPreference =
  | 'allt'
  | 'pescatarisk'
  | 'vegetarisk'
  | 'vegansk';

export type AllergenId =
  | 'laktos'
  | 'mjolkprotein'
  | 'gluten'
  | 'notter'
  | 'jordnotter'
  | 'agg'
  | 'fisk'
  | 'skaldjur'
  | 'soja'
  | 'sesam';

export type SwedishStoreId =
  | 'ica_nara'
  | 'ica_maxi'
  | 'coop'
  | 'stora_coop'
  | 'willys'
  | 'hemkop'
  | 'city_gross'
  | 'tempo'
  | 'handlarn'
  | 'mathem';

export type MealType = 'frukost' | 'lunch' | 'middag' | 'mellanmal';

export type AisleCategory =
  | 'Frukt & grönt'
  | 'Mejeri, ost & ägg'
  | 'Kött, fågel & fisk'
  | 'Vegetariskt & baljväxter'
  | 'Bröd, gryn & pasta'
  | 'Skafferi & kryddor'
  | 'Frys';

export type DayName =
  | 'Måndag'
  | 'Tisdag'
  | 'Onsdag'
  | 'Torsdag'
  | 'Fredag'
  | 'Lördag'
  | 'Söndag';

export interface UserProfile {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activity: ActivityLevel;
  goal: GoalType;
  diet: DietPreference;
  allergies: AllergenId[];
  customExcluded: string[];
  stores: SwedishStoreId[];
  weeklyBudgetSek: number;
}

export interface StoreInfo {
  id: SwedishStoreId;
  name: string;
  chain: string;
  owner: string;
  priceLevel: 1 | 2 | 3; // 1 = lågpris, 2 = mellanklass, 3 = bredare/närbutik
  priceLabel: string;
  strength: string;
  privateLabel: string;
  assortmentScore: number; // 1-10
  priceMultiplier: number; // relative to baseline 1.0
}

export interface AllergenInfo {
  id: AllergenId;
  label: string;
  shortNote: string;
}

export interface IngredientSwap {
  forAllergens: AllergenId[];
  replacementName: string;
  note: string;
}

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
  aisle: AisleCategory;
  approxPriceSek: number;
  allergens?: AllergenId[];
  swaps?: IngredientSwap[];
  storeTip?: Partial<Record<'ica' | 'coop' | 'willys' | 'hemkop' | 'city_gross' | 'tempo' | 'handlarn' | 'mathem', string>>;
  common?: boolean; // basic pantry item available everywhere
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  mealType: MealType;
  prepMinutes: number;
  difficulty: 'Enkel' | 'Medel';
  dietTags: DietPreference[];
  image?: string;
  accentTone: 'forest' | 'slate' | 'oat' | 'berry' | 'amber';
  baseCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Allergens that CANNOT be safely substituted out of this dish */
  hardAllergens: AllergenId[];
  /** Stores where all specialty ingredients are reliably carried */
  preferredStores: SwedishStoreId[];
  maintenanceTip: string;
}

export interface AdaptedIngredient extends RecipeIngredient {
  scaledAmount: number;
  displayName: string;
  swapNote?: string;
  matchedStoreTip?: string;
}

export interface PlannedMeal {
  mealType: MealType;
  recipeId: string;
  portionScale: number;
}

export interface DayPlan {
  day: DayName;
  meals: PlannedMeal[];
}

export interface WeeklyMenu {
  createdAt: string;
  targetCalories: number;
  days: DayPlan[];
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  deltaCalories: number;
  bmi: number;
  bmiCategory: string;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  mealTargets: Record<MealType, number>;
}

export interface ShoppingListItem {
  key: string;
  name: string;
  totalAmount: number;
  unit: string;
  aisle: AisleCategory;
  approxPriceSek: number;
  swapNote?: string;
  storeTip?: string;
  recipes: string[];
}
