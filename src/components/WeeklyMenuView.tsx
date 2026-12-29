import { useState } from 'react';
import {
  Copy,
  Printer,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import {
  MealType,
  NutritionTargets,
  Recipe,
  UserProfile,
  WeeklyMenu,
} from '../types';
import { RECIPE_BY_ID } from '../data/recipes';
import { ALLERGEN_LABEL } from '../data/allergens';
import { getCheapestSelectedStore, STORE_BY_ID } from '../data/stores';
import {
  DAY_NAMES,
  estimateMenuCostSek,
  formatSvNumber,
  getDayTotals,
  getRecipeSafeAllergensRemoved,
  getStoreAvailabilityScore,
  MEAL_TYPE_LABEL,
} from '../utils/nutrition';
import { RecipeVisual } from './RecipeVisual';

interface WeeklyMenuViewProps {
  menu: WeeklyMenu;
  profile: UserProfile;
  targets: NutritionTargets;
  onRegenerate: () => void;
  onSwapMeal: (dayIndex: number, mealType: MealType) => void;
  onSelectRecipe: (recipe: Recipe, portionScale: number, swapAction: () => void) => void;
  onOpenProfile: () => void;
  onOpenShoppingList: () => void;
  onCopyText: (text: string, message: string) => void;
}

export function WeeklyMenuView({
  menu,
  profile,
  targets,
  onRegenerate,
  onSwapMeal,
  onSelectRecipe,
  onOpenProfile,
  onOpenShoppingList,
  onCopyText,
}: WeeklyMenuViewProps) {
  const [selectedDay, setSelectedDay] = useState<number | 'week'>(0);

  const cheapestStore = getCheapestSelectedStore(profile.stores);
  const storeNames = profile.stores.map((id) => STORE_BY_ID[id].chain);
  const uniqueStoreNames = Array.from(new Set(storeNames));
  const estMenuCost = estimateMenuCostSek(menu, profile);
  const hasBudget = profile.weeklyBudgetSek > 0;
  const overBudget = hasBudget && estMenuCost > profile.weeklyBudgetSek;

  const copyMenuText = () => {
    const lines: string[] = [
      `Matbalans – Veckomeny (${formatSvNumber(targets.targetCalories)} kcal/dag)`,
      profile.allergies.length > 0
        ? `Allergier: ${profile.allergies.map((a) => ALLERGEN_LABEL[a]).join(', ')}`
        : 'Allergier: Inga valda',
      `Svenska butiker: ${uniqueStoreNames.join(', ')}`,
      '',
    ];
    menu.days.forEach((day) => {
      const totals = getDayTotals(day);
      lines.push(`${day.day} (${formatSvNumber(totals.calories)} kcal)`);
      day.meals.forEach((m) => {
        const r = RECIPE_BY_ID[m.recipeId];
        if (!r) return;
        const kcal = Math.round(r.baseCalories * m.portionScale);
        lines.push(
          `  - ${MEAL_TYPE_LABEL[m.mealType]}: ${r.title} (${kcal} kcal, ${formatSvNumber(m.portionScale, 2)} port)`
        );
      });
      lines.push('');
    });
    onCopyText(lines.join('\n'), 'Veckomenyn kopierades till urklipp');
  };

  const activeDayPlan =
    selectedDay === 'week' ? null : menu.days[selectedDay];
  const dayTotals = activeDayPlan ? getDayTotals(activeDayPlan) : null;
  const kcalPct = dayTotals
    ? Math.min(115, Math.round((dayTotals.calories / targets.targetCalories) * 100))
    : 100;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#191D1A]">
            Din personliga veckomeny
          </h1>
          <p className="text-sm text-[#525B55] leading-relaxed">
            Mål {formatSvNumber(targets.targetCalories)} kcal/dag ·{' '}
            {profile.weightKg} kg, {profile.heightCm} cm, {profile.age} år ·{' '}
            {profile.allergies.length > 0
              ? `Anpassad för ${profile.allergies.map((a) => ALLERGEN_LABEL[a].toLowerCase()).join(', ')}`
              : 'Inga allergier valda'}{' '}
            · {uniqueStoreNames.join(', ')} ·{' '}
            <span className={overBudget ? 'text-[#9B2C2C] font-medium' : 'text-[#1B4332] font-medium'}>
              ca {formatSvNumber(estMenuCost)} kr
              {hasBudget ? ` / ${formatSvNumber(profile.weeklyBudgetSek)} kr budget` : ''}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Ändra uppgifter
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Ny meny
          </button>
          <button
            type="button"
            onClick={copyMenuText}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            Kopiera
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Skriv ut
          </button>
        </div>
      </div>

      {/* Day selector segmented bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EAEFEA] rounded-xl">
          {DAY_NAMES.map((day, idx) => {
            const active = selectedDay === idx;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#191D1A] shadow-sm'
                    : 'text-[#525B55] hover:text-[#191D1A]'
                }`}
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day.slice(0, 3)}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSelectedDay('week')}
            className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              selectedDay === 'week'
                ? 'bg-white text-[#191D1A] shadow-sm'
                : 'text-[#525B55] hover:text-[#191D1A]'
            }`}
          >
            Hela veckan
          </button>
        </div>
      </div>

      {/* SINGLE DAY VIEW */}
      {activeDayPlan && dayTotals && (
        <div className="space-y-6">
          {/* Day Balance Bar */}
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 min-w-[240px]">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-[#191D1A]">
                    {activeDayPlan.day}s energibalans
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#1B4332]">
                    {formatSvNumber(dayTotals.calories)} /{' '}
                    {formatSvNumber(targets.targetCalories)} kcal
                  </span>
                </div>
                <div className="h-2 bg-[#ECEFE9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1B4332] rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, kcalPct)}%` }}
                  />
                </div>
                <p className="text-xs text-[#525B55]">
                  {Math.abs(dayTotals.calories - targets.targetCalories) <= 90
                    ? 'I jämn balans med ditt dagliga behov'
                    : dayTotals.calories < targets.targetCalories
                      ? `${formatSvNumber(targets.targetCalories - dayTotals.calories)} kcal under dagsmålet`
                      : `${formatSvNumber(dayTotals.calories - targets.targetCalories)} kcal över dagsmålet`}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-7 text-sm">
                <div>
                  <p className="text-xs text-[#525B55]">Protein</p>
                  <p className="font-mono font-semibold tabular-nums text-[#191D1A]">
                    {dayTotals.protein} g
                    <span className="text-xs font-normal text-[#525B55]">
                      {' '}
                      / {targets.proteinGrams}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525B55]">Kolhydrater</p>
                  <p className="font-mono font-semibold tabular-nums text-[#191D1A]">
                    {dayTotals.carbs} g
                    <span className="text-xs font-normal text-[#525B55]">
                      {' '}
                      / {targets.carbsGrams}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525B55]">Fett</p>
                  <p className="font-mono font-semibold tabular-nums text-[#191D1A]">
                    {dayTotals.fat} g
                    <span className="text-xs font-normal text-[#525B55]">
                      {' '}
                      / {targets.fatGrams}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#525B55]">Fiber</p>
                  <p className="font-mono font-semibold tabular-nums text-[#191D1A]">
                    {dayTotals.fiber} g
                    <span className="text-xs font-normal text-[#525B55]">
                      {' '}
                      / {targets.fiberGrams}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Meal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeDayPlan.meals.map((meal) => {
              const recipe = RECIPE_BY_ID[meal.recipeId];
              if (!recipe) {
                return (
                  <div
                    key={meal.mealType}
                    className="bg-white border border-[#E2E6E0] rounded-xl p-6 flex flex-col justify-between gap-3"
                  >
                    <p className="text-xs font-medium text-[#525B55]">
                      {MEAL_TYPE_LABEL[meal.mealType]}
                    </p>
                    <p className="text-sm text-[#191D1A]">
                      Inget recept matchar alla dina valda allergier och
                      kostfilter för denna måltid. Justera gärna dina inställningar.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenProfile}
                      className="self-start text-sm font-medium text-[#1B4332] hover:underline cursor-pointer"
                    >
                      Ändra filter
                    </button>
                  </div>
                );
              }

              const kcal = Math.round(recipe.baseCalories * meal.portionScale);
              const protein = Math.round(recipe.protein * meal.portionScale);
              const carbs = Math.round(recipe.carbs * meal.portionScale);
              const fat = Math.round(recipe.fat * meal.portionScale);
              const adaptedAllergens = getRecipeSafeAllergensRemoved(
                recipe,
                profile
              );
              const storeStatus = getStoreAvailabilityScore(
                recipe,
                profile.stores
              );
              const swapFn = () => onSwapMeal(selectedDay as number, meal.mealType);

              return (
                <article
                  key={meal.mealType}
                  className="group bg-white border border-[#E2E6E0] rounded-xl overflow-hidden flex flex-col transition-shadow hover:shadow-md print-break-inside-avoid"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRecipe(recipe, meal.portionScale, swapFn)}
                    className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332]"
                  >
                    <RecipeVisual recipe={recipe} aspectClass="aspect-[16/10]" />
                  </button>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-[#525B55]">
                        {MEAL_TYPE_LABEL[meal.mealType]} · {recipe.prepMinutes}{' '}
                        min · {formatSvNumber(meal.portionScale, 2)} port ·{' '}
                        {storeStatus.label}
                      </p>
                      <h2 className="font-display text-xl font-semibold text-[#191D1A] leading-snug">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectRecipe(recipe, meal.portionScale, swapFn)
                          }
                          className="text-left hover:text-[#1B4332] transition-colors cursor-pointer"
                        >
                          {recipe.title}
                        </button>
                      </h2>
                      <p className="text-sm text-[#525B55] leading-relaxed">
                        {recipe.subtitle}
                      </p>
                      {adaptedAllergens.length > 0 && (
                        <p className="text-xs font-medium text-[#1B4332]">
                          Anpassad för:{' '}
                          {adaptedAllergens
                            .map((a) => ALLERGEN_LABEL[a].toLowerCase())
                            .join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#ECEFE9] flex items-center justify-between gap-3">
                      <p className="font-mono text-xs tabular-nums text-[#525B55]">
                        <strong className="text-[#191D1A] font-semibold">
                          {kcal} kcal
                        </strong>{' '}
                        · P {protein}g · K {carbs}g · F {fat}g
                      </p>

                      <div className="flex items-center gap-3 no-print shrink-0">
                        <button
                          type="button"
                          onClick={swapFn}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#525B55] hover:text-[#191D1A] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Byt
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onSelectRecipe(recipe, meal.portionScale, swapFn)
                          }
                          className="text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Visa recept
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* FULL WEEK OVERVIEW */}
      {selectedDay === 'week' && (
        <div className="bg-white border border-[#E2E6E0] rounded-xl overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6E0] bg-[#F7F8F6] text-xs font-medium text-[#525B55]">
                <th className="py-3.5 px-4 w-32">Dag</th>
                <th className="py-3.5 px-4">Frukost</th>
                <th className="py-3.5 px-4">Lunch</th>
                <th className="py-3.5 px-4">Middag</th>
                <th className="py-3.5 px-4">Mellanmål</th>
                <th className="py-3.5 px-4 text-right w-28">Totalt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9] text-sm">
              {menu.days.map((day, idx) => {
                const totals = getDayTotals(day);
                return (
                  <tr
                    key={day.day}
                    className="hover:bg-[#FAFBF9] transition-colors"
                  >
                    <td className="py-4 px-4 align-top">
                      <button
                        type="button"
                        onClick={() => setSelectedDay(idx)}
                        className="font-medium text-[#1B4332] hover:underline cursor-pointer"
                      >
                        {day.day}
                      </button>
                    </td>
                    {(['frukost', 'lunch', 'middag', 'mellanmal'] as MealType[]).map(
                      (type) => {
                        const meal = day.meals.find((m) => m.mealType === type);
                        const recipe = meal ? RECIPE_BY_ID[meal.recipeId] : null;
                        if (!recipe || !meal) {
                          return (
                            <td
                              key={type}
                              className="py-4 px-4 align-top text-xs text-[#525B55]"
                            >
                              —
                            </td>
                          );
                        }
                        const kcal = Math.round(
                          recipe.baseCalories * meal.portionScale
                        );
                        return (
                          <td key={type} className="py-4 px-4 align-top">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectRecipe(recipe, meal.portionScale, () =>
                                  onSwapMeal(idx, type)
                                )
                              }
                              className="text-left group cursor-pointer"
                            >
                              <p className="font-medium text-[#191D1A] group-hover:text-[#1B4332] leading-snug">
                                {recipe.title}
                              </p>
                              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#525B55]">
                                {kcal} kcal
                              </p>
                            </button>
                          </td>
                        );
                      }
                    )}
                    <td className="py-4 px-4 align-top text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#191D1A]">
                        {formatSvNumber(totals.calories)}
                      </p>
                      <p className="text-[11px] text-[#525B55]">kcal</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CTA strip to Shopping List */}
      <div className="bg-[#E9F0EC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <p className="font-display text-lg font-semibold text-[#191D1A]">
            Redo att handla på {cheapestStore.name}?
          </p>
          <p className="text-sm text-[#525B55]">
            Vi har slagit ihop alla ingredienser för veckan och sorterat dem efter
            svensk butiksavdelning – inklusive allergibytten.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenShoppingList}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          Öppna inköpslistan
        </button>
      </div>
    </div>
  );
}
