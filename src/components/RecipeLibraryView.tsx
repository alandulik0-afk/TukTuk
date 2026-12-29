import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MealType, NutritionTargets, Recipe, UserProfile } from '../types';
import { RECIPES } from '../data/recipes';
import { ALLERGEN_LABEL } from '../data/allergens';
import {
  computePortionScale,
  getRecipeSafeAllergensRemoved,
  isRecipeSafe,
  MEAL_TYPE_LABEL,
} from '../utils/nutrition';
import { RecipeVisual } from './RecipeVisual';

interface RecipeLibraryViewProps {
  profile: UserProfile;
  targets: NutritionTargets;
  onSelectRecipe: (recipe: Recipe, portionScale: number) => void;
}

export function RecipeLibraryView({
  profile,
  targets,
  onSelectRecipe,
}: RecipeLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [mealFilter, setMealFilter] = useState<MealType | 'alla'>('alla');
  const [onlySafe, setOnlySafe] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (mealFilter !== 'alla' && r.mealType !== mealFilter) return false;
      if (onlySafe && !isRecipeSafe(r, profile)) return false;
      if (q) {
        const hay = [
          r.title,
          r.subtitle,
          ...r.ingredients.map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, mealFilter, onlySafe, profile]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 pb-16">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#191D1A]">
          Svenska balanserade recept
        </h1>
        <p className="text-sm text-[#525B55]">
          {filtered.length} recept visas · Portioner beräknas efter ditt mål på{' '}
          {targets.targetCalories} kcal/dag
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EAEFEA] rounded-xl overflow-x-auto">
          {(
            [
              ['alla', 'Alla'],
              ['frukost', 'Frukost'],
              ['lunch', 'Lunch'],
              ['middag', 'Middag'],
              ['mellanmal', 'Mellanmål'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMealFilter(id)}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mealFilter === id
                  ? 'bg-white text-[#191D1A] shadow-sm'
                  : 'text-[#525B55] hover:text-[#191D1A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#525B55] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sök recept eller råvara..."
              className="w-full sm:w-64 pl-9 pr-3.5 py-2 text-sm bg-white border border-[#D4DAD2] rounded-lg text-[#191D1A] placeholder:text-[#7B847E] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#191D1A] cursor-pointer whitespace-nowrap select-none">
            <input
              type="checkbox"
              checked={onlySafe}
              onChange={(e) => setOnlySafe(e.target.checked)}
              className="w-4 h-4 accent-[#1B4332] rounded cursor-pointer"
            />
            <span>Endast säkra för mig</span>
          </label>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E6E0] rounded-xl p-10 text-center space-y-3">
          <p className="font-display text-xl text-[#191D1A]">
            Inga recept matchade din sökning
          </p>
          <p className="text-sm text-[#525B55]">
            Prova ett annat sökord eller stäng av filtret för att se hela
            receptbanken.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setMealFilter('alla');
              setOnlySafe(false);
            }}
            className="mt-2 px-4 py-2 text-sm font-medium text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors cursor-pointer"
          >
            Återställ filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((recipe) => {
            const safe = isRecipeSafe(recipe, profile);
            const scale = computePortionScale(
              recipe,
              targets.mealTargets[recipe.mealType]
            );
            const adaptedAllergens = getRecipeSafeAllergensRemoved(
              recipe,
              profile
            );
            return (
              <article
                key={recipe.id}
                className="group bg-white border border-[#E2E6E0] rounded-xl overflow-hidden flex flex-col transition-shadow hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe, scale)}
                  className="text-left cursor-pointer"
                >
                  <RecipeVisual recipe={recipe} aspectClass="aspect-[4/3]" />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#525B55]">
                      {MEAL_TYPE_LABEL[recipe.mealType]} · {recipe.prepMinutes}{' '}
                      min · {recipe.baseCalories} kcal bas
                    </p>
                    <h2 className="font-display text-lg font-semibold text-[#191D1A] leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectRecipe(recipe, scale)}
                        className="text-left hover:text-[#1B4332] transition-colors cursor-pointer"
                      >
                        {recipe.title}
                      </button>
                    </h2>
                    <p className="text-sm text-[#525B55] line-clamp-2">
                      {recipe.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECEFE9] flex items-center justify-between gap-2 text-xs">
                    <span className={safe ? 'text-[#1B4332] font-medium' : 'text-[#9B2C2C] font-medium'}>
                      {!safe
                        ? 'Innehåller vald allergen'
                        : adaptedAllergens.length > 0
                          ? `Anpassas (${adaptedAllergens.map((a) => ALLERGEN_LABEL[a].toLowerCase()).join(', ')})`
                          : 'Passar din profil'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe, scale)}
                      className="font-semibold text-[#1B4332] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Öppna
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
