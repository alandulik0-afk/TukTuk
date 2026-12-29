import { useEffect } from 'react';
import { Clock, RefreshCw, X } from 'lucide-react';
import { Recipe, UserProfile } from '../types';
import {
  adaptRecipeIngredients,
  formatSvNumber,
  getStoreAvailabilityScore,
  MEAL_TYPE_LABEL,
} from '../utils/nutrition';
import { RecipeVisual } from './RecipeVisual';

interface RecipeDetailModalProps {
  recipe: Recipe;
  profile: UserProfile;
  portionScale: number;
  onClose: () => void;
  onSwap?: () => void;
}

export function RecipeDetailModal({
  recipe,
  profile,
  portionScale,
  onClose,
  onSwap,
}: RecipeDetailModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const { ingredients, swapNotes } = adaptRecipeIngredients(
    recipe,
    profile,
    portionScale
  );
  const storeInfo = getStoreAvailabilityScore(recipe, profile.stores);

  const kcal = Math.round(recipe.baseCalories * portionScale);
  const protein = Math.round(recipe.protein * portionScale);
  const carbs = Math.round(recipe.carbs * portionScale);
  const fat = Math.round(recipe.fat * portionScale);
  const fiber = Math.round(recipe.fiber * portionScale);
  const approxCost = Math.round(
    ingredients.reduce((sum, i) => sum + i.approxPriceSek * portionScale, 0)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E2E6E0] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Stäng recept"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E2E6E0] flex items-center justify-center text-[#191D1A] hover:bg-[#F0F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <RecipeVisual recipe={recipe} aspectClass="aspect-[16/9] sm:aspect-[21/9]" />

        <div className="p-6 sm:p-8 space-y-7">
          {/* Header */}
          <div className="space-y-2">
            <p className="text-xs text-[#525B55]">
              {MEAL_TYPE_LABEL[recipe.mealType]} · {recipe.prepMinutes} min ·{' '}
              {recipe.difficulty} · {storeInfo.label}
            </p>
            <h2
              id="recipe-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#191D1A] leading-tight"
            >
              {recipe.title}
            </h2>
            <p className="text-sm sm:text-base text-[#525B55] leading-relaxed">
              {recipe.subtitle}
            </p>
          </div>

          {/* Scaled Nutrition Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-4 border-y border-[#E2E6E0]">
            <div>
              <p className="text-xs text-[#525B55]">Energi</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#191D1A]">
                {kcal} <span className="text-xs font-normal text-[#525B55]">kcal</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B55]">Protein</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#191D1A]">
                {protein} g
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B55]">Kolhydrater</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#191D1A]">
                {carbs} g
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B55]">Fett</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#191D1A]">
                {fat} g
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B55]">Fiber</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#191D1A]">
                {fiber} g
              </p>
            </div>
          </div>

          {/* Allergy swaps note */}
          {swapNotes.length > 0 && (
            <div className="p-4 rounded-xl bg-[#E9F0EC] space-y-1">
              <p className="text-xs font-semibold text-[#1B4332]">
                Anpassningar gjorda för dina allergier
              </p>
              <ul className="text-sm text-[#191D1A] space-y-1 list-disc list-inside">
                {swapNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Ingredients + Steps */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#191D1A]">
                  Ingredienser
                </h3>
                <span className="text-xs text-[#525B55] tabular-nums">
                  {portionScale === 1
                    ? '1 portion'
                    : `${formatSvNumber(portionScale, 2)} port`}
                </span>
              </div>

              <ul className="divide-y divide-[#ECEFE9]">
                {ingredients.map((ing, idx) => (
                  <li key={`${ing.displayName}-${idx}`} className="py-2.5 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[#191D1A] font-medium">
                        {ing.displayName}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#525B55] whitespace-nowrap shrink-0">
                        {formatSvNumber(ing.scaledAmount, 1)} {ing.unit}
                      </span>
                    </div>
                    {ing.matchedStoreTip && (
                      <p className="mt-0.5 text-xs text-[#525B55]">
                        Butikstips: {ing.matchedStoreTip}
                      </p>
                    )}
                    {ing.swapNote && (
                      <p className="mt-0.5 text-xs text-[#1B4332]">
                        Allergianpassad råvara
                      </p>
                    )}
                  </li>
                ))}
              </ul>

              <p className="text-xs text-[#525B55] pt-1">
                Uppskattad kostnad: ca {approxCost} kr för denna portion.
              </p>
            </div>

            <div className="md:col-span-7 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#191D1A]">
                Gör så här
              </h3>
              <ol className="space-y-3.5">
                {recipe.steps.map((step, idx) => (
                  <li key={idx} className="flex gap-3 text-sm leading-relaxed text-[#191D1A]">
                    <span className="font-mono text-xs font-semibold text-[#1B4332] bg-[#E9F0EC] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="pt-4 border-t border-[#ECEFE9]">
                <p className="text-xs font-semibold text-[#525B55]">
                  Därför passar rätten för viktbalans
                </p>
                <p className="mt-1 text-sm text-[#191D1A] leading-relaxed">
                  {recipe.maintenanceTip}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E6E0]">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#525B55]">
              <Clock className="w-3.5 h-3.5" />
              <span>Tillagningstid ca {recipe.prepMinutes} minuter</span>
            </div>
            <div className="flex items-center gap-2.5">
              {onSwap && (
                <button
                  type="button"
                  onClick={() => {
                    onSwap();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Byt ut rätt
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors cursor-pointer"
              >
                Klar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
