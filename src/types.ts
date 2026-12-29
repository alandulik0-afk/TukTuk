export type DietPreference = 'allt' | 'pescatarisk' | 'vegetarisk' | 'vegansk';
export type AllergenId = 'laktos' | 'mjolkprotein' | 'gluten' | 'notter' | 'jordnotter' | 'agg' | 'fisk' | 'skaldjur' | 'soja' | 'sesam';
export type SwedishStoreId = 'ica_nara' | 'ica_maxi' | 'coop' | 'stora_coop' | 'willys' | 'hemkop' | 'city_gross' | 'tempo' | 'handlarn' | 'mathem';
export type MealType = 'frukost' | 'lunch' | 'middag' | 'mellanmal';
export type AisleCategory = 'Frukt & grönt' | 'Mejeri, ost & ägg' | 'Kött, fågel & fisk' | 'Vegetariskt & baljväxter' | 'Bröd, gryn & pasta' | 'Skafferi & kryddor' | 'Frys';
export type DayName = 'Måndag' | 'Tisdag' | 'Onsdag' | 'Torsdag' | 'Fredag' | 'Lördag' | 'Söndag';
export interface StoreInfo { id: SwedishStoreId; name: string; chain: string; owner: string; priceLevel: 1 | 2 | 3; priceLabel: string; strength: string; privateLabel: string; assortmentScore: number; priceMultiplier: number; }
export interface AllergenInfo { id: AllergenId; label: string; shortNote: string; }
export interface IngredientSwap { forAllergens: AllergenId[]; replacementName: string; note: string; }
export interface RecipeIngredient {
  name: string; amount: number; unit: string; aisle: AisleCategory; approxPriceSek: number;
  allergens?: AllergenId[]; swaps?: IngredientSwap[];
  storeTip?: Partial<Record<'ica' | 'coop' | 'willys' | 'hemkop' | 'city_gross' | 'tempo' | 'handlarn' | 'mathem', string>>;
  common?: boolean;
}
export interface Recipe {
  id: string; title: string; subtitle: string; mealType: MealType; prepMinutes: number;
  difficulty: 'Enkel' | 'Medel'; dietTags: DietPreference[]; image?: string;
  accentTone: 'forest' | 'slate' | 'oat' | 'berry' | 'amber';
  ingredients: RecipeIngredient[]; steps: string[]; hardAllergens: AllergenId[];
  preferredStores: SwedishStoreId[];
}
