import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Clock3, CookingPot, Search, ShoppingBasket, SlidersHorizontal, X } from 'lucide-react';
import { RECIPES } from './data/recipes';
import { ALLERGENS } from './data/allergens';
import { Recipe, MealType, DayName, AllergenId, DietPreference } from './types';
import { RecipeVisual } from './components/RecipeVisual';

type MealSlot = 'frukost' | 'fika' | 'middag';
type View = 'vecka' | 'recept' | 'inkop' | 'installningar';
type Settings = { diet: DietPreference; allergies: AllergenId[] };
type WeekPlan = Record<DayName, Record<MealSlot, string>>;
const DAYS: DayName[] = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag', 'Söndag'];
const MEALS: { id: MealSlot; label: string }[] = [{ id: 'frukost', label: 'Frukost' }, { id: 'fika', label: 'Fika' }, { id: 'middag', label: 'Middag' }];
const DEFAULT_SETTINGS: Settings = { diet: 'allt', allergies: [] };
const STORAGE_KEY = 'matplaneraren_v1';
const recipeTypeForSlot = (slot: MealSlot): MealType => slot === 'fika' ? 'mellanmal' : slot;
const ingredientMatches = (ingredient: string, pantry: string[]) => pantry.some((item) => ingredient.toLocaleLowerCase('sv').includes(item) || item.includes(ingredient.toLocaleLowerCase('sv')));

function isSuitable(recipe: Recipe, settings: Settings) {
  if (!recipe.dietTags.includes(settings.diet)) return false;
  if ((recipe.hardAllergens || []).some((id) => settings.allergies.includes(id))) return false;
  return !(recipe.ingredients || []).some((ingredient) => (ingredient.allergens || []).some((id) => settings.allergies.includes(id)));
}
function makeWeek(settings: Settings): WeekPlan {
  const result = {} as WeekPlan;
  for (const day of DAYS) {
    result[day] = { frukost: '', lunch: '', middag: '' };
    for (const meal of MEALS) {
      const choices = RECIPES.filter((recipe) => recipe.mealType === recipeTypeForSlot(meal.id) && isSuitable(recipe, settings));
      if (choices.length) result[day][meal.id] = choices[Math.floor(Math.random() * choices.length)].id;
    }
  }
  return result;
}
function readSaved() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as { settings?: Settings; plan?: Partial<WeekPlan> & Record<DayName, Partial<Record<'frukost' | 'lunch' | 'fika' | 'middag', string>>>; servings?: number; pantry?: string[] };
    if (parsed.plan) {
      const migrated = {} as WeekPlan;
      for (const day of DAYS) {
        migrated[day] = {
          frukost: parsed.plan[day]?.frukost || '',
          fika: parsed.plan[day]?.fika || '',
          middag: parsed.plan[day]?.middag || '',
        };
      }
      return { ...parsed, plan: migrated };
    }
    return parsed as { settings?: Settings; plan?: WeekPlan; servings?: number; pantry?: string[] };
  } catch { return null; }
}

function App() {
  const saved = useMemo(() => readSaved(), []);
  const [settings, setSettings] = useState<Settings>(saved?.settings || DEFAULT_SETTINGS);
  const [plan, setPlan] = useState<WeekPlan>(saved?.plan || makeWeek(saved?.settings || DEFAULT_SETTINGS));
  const [servings, setServings] = useState(saved?.servings || 2);
  const [pantryText, setPantryText] = useState((saved?.pantry || []).join(', '));
  const pantry = useMemo(() => pantryText.split(',').map((item) => item.trim().toLocaleLowerCase('sv')).filter(Boolean), [pantryText]);
  const [view, setView] = useState<View>('vecka');
  const [query, setQuery] = useState('');
  const [mealFilter, setMealFilter] = useState<MealType | 'alla'>('alla');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const safeRecipes = useMemo(() => RECIPES.filter((recipe) => isSuitable(recipe, settings)), [settings]);
  const recipeById = useMemo(() => new Map<string, Recipe>(RECIPES.map((recipe) => [recipe.id, recipe] as const)), []);
  const filteredRecipes = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('sv');
    return safeRecipes.filter((recipe) => {
      if (mealFilter !== 'alla' && recipe.mealType !== mealFilter) return false;
      if (!term) return true;
      return [recipe.title, recipe.subtitle, ...recipe.ingredients.map((item) => item.name)].join(' ').toLocaleLowerCase('sv').includes(term);
    });
  }, [safeRecipes, query, mealFilter]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, plan, servings, pantry })); } catch { /* local storage unavailable */ }
  }, [settings, plan, servings, pantry]);

  const updateSettings = (next: Settings) => { setSettings(next); setPlan(makeWeek(next)); };
  const setMeal = (day: DayName, meal: MealSlot, recipeId: string) => setPlan((current) => ({ ...current, [day]: { ...current[day], [meal]: recipeId } }));
  const planFromPantry = () => {
    const next = {} as WeekPlan;
    for (const day of DAYS) {
      next[day] = { frukost: '', fika: '', middag: '' };
      for (const meal of MEALS) {
        const choices = safeRecipes.filter((recipe) => recipe.mealType === recipeTypeForSlot(meal.id));
        const ranked = choices.map((recipe) => ({
          recipe,
          matches: recipe.ingredients.filter((ingredient) => ingredientMatches(ingredient.name, pantry)).length,
        })).filter((item) => item.matches > 0).sort((a, b) => b.matches - a.matches);
        if (ranked.length) next[day][meal.id] = ranked[0].recipe.id;
      }
    }
    setPlan(next);
    setView('vecka');
  };
  const toggleAllergen = (id: AllergenId) => {
    const next = settings.allergies.includes(id) ? settings.allergies.filter((item) => item !== id) : [...settings.allergies, id];
    updateSettings({ ...settings, allergies: next });
  };
  const shoppingItems = useMemo(() => {
    const items = new Map<string, { name: string; amount: number; unit: string; aisle: string }>();
    for (const day of DAYS) for (const meal of MEALS) {
      const recipe = recipeById.get(plan[day]?.[meal.id] || '');
      if (!recipe || !isSuitable(recipe, settings)) continue;
      for (const ingredient of recipe.ingredients) {
        const key = ingredient.name.toLocaleLowerCase('sv') + '|' + ingredient.unit;
        const previous = items.get(key);
        items.set(key, { name: ingredient.name, amount: (previous?.amount || 0) + ingredient.amount * servings, unit: ingredient.unit, aisle: ingredient.aisle });
      }
    }
    return [...items.values()].sort((a, b) => a.aisle.localeCompare(b.aisle, 'sv') || a.name.localeCompare(b.name, 'sv'));
  }, [plan, recipeById, servings, settings]);
  const nav = [
    { id: 'vecka' as View, label: 'Veckoplan', icon: CalendarDays },
    { id: 'recept' as View, label: 'Recept', icon: CookingPot },
    { id: 'inkop' as View, label: 'Inköpslista', icon: ShoppingBasket },
    { id: 'installningar' as View, label: 'Inställningar', icon: SlidersHorizontal },
  ];

  return <div className="min-h-screen bg-[#F7F8F6] text-[#191D1A]">
    <header className="sticky top-0 z-30 border-b border-[#E2E6E0] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button onClick={() => setView('vecka')} className="flex items-center gap-3 text-left">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332] text-white"><CookingPot size={21}/></span>
          <span><span className="block font-display text-lg font-semibold">Matplaneraren</span><span className="block text-xs text-[#66716A]">Veckans mat, enklare planerat</span></span>
        </button>
        <nav className="hidden items-center gap-1 md:flex">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => setView(item.id)} className={'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm ' + (view === item.id ? 'bg-[#E9F0EC] font-semibold text-[#1B4332]' : 'text-[#525B55] hover:bg-[#F0F3EF]')}><Icon size={16}/>{item.label}</button>; })}</nav>
        <span className="rounded-full bg-[#E9F0EC] px-3 py-1.5 text-xs font-medium text-[#1B4332]">{safeRecipes.length} recept</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-[#EEF0EC] px-3 py-2 md:hidden">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => setView(item.id)} className={'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs ' + (view === item.id ? 'bg-[#E9F0EC] font-semibold text-[#1B4332]' : 'text-[#525B55]')}><Icon size={15}/>{item.label}</button>; })}</nav>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      {view === 'vecka' && <section className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-wider text-[#4B6B5A]">Planera smartare</p><h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Din veckoplan</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525B55]">Välj rätter för veckan, byt måltider när du vill och skapa en samlad inköpslista.</p></div><button onClick={() => setPlan(makeWeek(settings))} className="rounded-lg bg-[#1B4332] px-4 py-3 text-sm font-semibold text-white hover:bg-[#143326]">Skapa ny veckoplan</button></div>
        <div className="rounded-xl border border-[#E2E6E0] bg-white p-4 space-y-3"><div><label className="text-sm font-semibold" htmlFor="pantry">Vad har du hemma?</label><p className="mt-1 text-xs text-[#66716A]">Skriv ingredienser separerade med kommatecken, till exempel havregryn, banan, ägg, mjölk, potatis.</p></div><textarea id="pantry" value={pantryText} onChange={(event) => setPantryText(event.target.value)} placeholder="Skriv maten du har hemma..." className="min-h-24 w-full rounded-lg border border-[#D4DAD2] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1B4332]" /><button onClick={planFromPantry} disabled={pantry.length === 0} className="rounded-lg bg-[#1B4332] px-4 py-3 text-sm font-semibold text-white hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-40">Välj frukost, fika och middag åt mig</button><p className="text-xs text-[#66716A]">Förslagen prioriterar recept som använder ingredienser du har hemma. Kontrollera alltid vad som saknas och allergenerna.</p></div>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E6E0] bg-white p-4"><label className="text-sm font-medium">Portioner per måltid</label><select value={servings} onChange={(event) => setServings(Number(event.target.value))} className="rounded-lg border border-[#D4DAD2] bg-white px-3 py-2 text-sm">{[1,2,3,4,5,6,7,8].map((number) => <option key={number} value={number}>{number}</option>)}</select><span className="text-xs text-[#66716A]">Inköpslistan räknas om automatiskt.</span></div>
        <div className="space-y-4">{DAYS.map((day) => <article key={day} className="overflow-hidden rounded-xl border border-[#E2E6E0] bg-white"><div className="border-b border-[#E9ECE7] bg-[#F0F3EF] px-5 py-3 font-semibold">{day}</div><div className="grid gap-3 p-4 md:grid-cols-3">{MEALS.map((meal) => { const recipe = recipeById.get(plan[day][meal.id]); const choices = safeRecipes.filter((item) => item.mealType === recipeTypeForSlot(meal.id)); return <div key={meal.id} className="min-w-0 space-y-2"><label className="text-xs font-semibold uppercase tracking-wide text-[#66716A]">{meal.label}</label><select value={recipe?.id || ''} onChange={(event) => setMeal(day, meal.id, event.target.value)} className="w-full rounded-lg border border-[#D4DAD2] bg-white px-3 py-2.5 text-sm"><option value="">Välj recept</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>{recipe && <button onClick={() => setSelectedRecipe(recipe)} className="flex w-full items-center gap-3 rounded-lg bg-[#F7F8F6] p-2 text-left hover:bg-[#EEF2ED]"><div className="h-14 w-16 shrink-0 overflow-hidden rounded-md"><RecipeVisual recipe={recipe} aspectClass="h-full w-full"/></div><span className="min-w-0"><span className="block line-clamp-2 text-sm font-medium">{recipe.title}</span><span className="mt-1 flex items-center gap-1 text-xs text-[#66716A]"><Clock3 size={12}/>{recipe.prepMinutes} min</span></span></button>}</div>; })}</div></article>)}</div>
      </section>}

      {view === 'recept' && <section className="space-y-6">
        <div><p className="text-sm font-semibold uppercase tracking-wider text-[#4B6B5A]">Hitta inspiration</p><h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Receptbibliotek</h1><p className="mt-2 text-sm text-[#525B55]">{filteredRecipes.length} recept visas med dina valda filter.</p></div>
        <div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#66716A]" size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Sök recept eller ingrediens" className="w-full rounded-lg border border-[#D4DAD2] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#1B4332]"/></div><select value={mealFilter} onChange={(event) => setMealFilter(event.target.value as MealType | 'alla')} className="rounded-lg border border-[#D4DAD2] bg-white px-3 py-3 text-sm"><option value="alla">Alla måltider</option><option value="frukost">Frukost</option><option value="lunch">Lunch</option><option value="mellanmal">Fika</option><option value="middag">Middag</option><option value="mellanmal">Mellanmål</option></select></div>
        {filteredRecipes.length === 0 ? <p className="rounded-xl border border-[#E2E6E0] bg-white p-8 text-center text-sm text-[#66716A]">Inga recept hittades. Prova att ändra sökningen eller filtren.</p> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredRecipes.map((recipe) => <button key={recipe.id} onClick={() => setSelectedRecipe(recipe)} className="overflow-hidden rounded-xl border border-[#E2E6E0] bg-white text-left transition-shadow hover:shadow-md"><RecipeVisual recipe={recipe} aspectClass="aspect-[16/10] w-full"/><div className="space-y-2 p-4"><p className="text-xs font-medium text-[#4B6B5A]">{recipe.mealType === 'frukost' ? 'Frukost' : recipe.mealType === 'lunch' ? 'Lunch' : recipe.mealType === 'middag' ? 'Middag' : 'Fika'} · {recipe.prepMinutes} min</p><h2 className="font-display text-lg font-semibold">{recipe.title}</h2><p className="line-clamp-2 text-sm text-[#66716A]">{recipe.subtitle}</p></div></button>)}</div>}
      </section>}

      {view === 'inkop' && <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wider text-[#4B6B5A]">Redo för affären</p><h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Inköpslista</h1><p className="mt-2 text-sm text-[#525B55]">Samlad från veckoplanen för {servings} portioner per måltid.</p></div><button onClick={() => window.print()} className="rounded-lg border border-[#D4DAD2] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#F0F3EF]">Skriv ut</button></div>
        {shoppingItems.length === 0 ? <p className="rounded-xl border border-[#E2E6E0] bg-white p-8 text-center text-sm text-[#66716A]">Välj recept i veckoplanen för att skapa en inköpslista.</p> : <div className="grid gap-4 sm:grid-cols-2">{[...new Set(shoppingItems.map((item) => item.aisle))].map((aisle) => <div key={aisle} className="rounded-xl border border-[#E2E6E0] bg-white p-5"><h2 className="mb-3 font-semibold">{aisle}</h2><ul className="space-y-3">{shoppingItems.filter((item) => item.aisle === aisle).map((item) => <li key={item.name + item.unit} className="flex items-center justify-between gap-3 border-b border-[#EEF0EC] pb-2 text-sm"><span>{item.name}</span><span className="shrink-0 font-mono text-xs text-[#66716A]">{Number(item.amount.toFixed(1))} {item.unit}</span></li>)}</ul></div>)}</div>}
        <p className="text-xs leading-relaxed text-[#66716A]">Mängderna är uppskattningar baserade på receptens ingredienslistor. Kontrollera alltid förpackningar och anpassa inköpen efter behov.</p>
      </section>}

      {view === 'installningar' && <section className="max-w-3xl space-y-6">
        <div><p className="text-sm font-semibold uppercase tracking-wider text-[#4B6B5A]">Anpassa innehållet</p><h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Matinställningar</h1><p className="mt-2 text-sm text-[#525B55]">Välj kostinriktning och ingredienser som ska filtreras bort från receptförslagen.</p></div>
        <div className="space-y-3 rounded-xl border border-[#E2E6E0] bg-white p-5"><h2 className="font-semibold">Kostinriktning</h2><select value={settings.diet} onChange={(event) => updateSettings({ ...settings, diet: event.target.value as DietPreference })} className="w-full rounded-lg border border-[#D4DAD2] bg-white px-3 py-3 text-sm"><option value="allt">Blandad kost</option><option value="vegetarisk">Vegetarisk</option><option value="vegansk">Vegansk</option><option value="pescatarisk">Pescatarisk</option></select></div>
        <div className="rounded-xl border border-[#E2E6E0] bg-white p-5"><h2 className="font-semibold">Filtrera bort allergener</h2><p className="mb-4 mt-1 text-xs leading-relaxed text-[#66716A]">Recept tas bort om ingredienslistan anger ett valt allergen.</p><div className="grid gap-3 sm:grid-cols-2">{ALLERGENS.map((allergen) => <label key={allergen.id} className="flex cursor-pointer items-start gap-3 rounded-lg bg-[#F7F8F6] p-3 text-sm"><input type="checkbox" checked={settings.allergies.includes(allergen.id)} onChange={() => toggleAllergen(allergen.id)} className="mt-0.5 h-4 w-4 accent-[#1B4332]"/><span><span className="block font-medium">{allergen.label}</span><span className="mt-0.5 block text-xs text-[#66716A]">{allergen.shortNote}</span></span></label>)}</div></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><strong>Viktigt om allergier:</strong> Filtren bygger på informationen som finns i recepten och kan inte garantera att en måltid är säker. Kontrollera alltid ingrediensförteckning, märkning om spår av allergener och risk för korskontaminering. Fråga en vuxen eller ansvarig person om du är osäker.</div>
        <button onClick={() => updateSettings(DEFAULT_SETTINGS)} className="rounded-lg border border-[#D4DAD2] bg-white px-4 py-2.5 text-sm font-medium hover:bg-[#F0F3EF]">Återställ inställningar</button>
      </section>}
    </main>
    <footer className="border-t border-[#E2E6E0] bg-white px-4 py-7 text-center text-xs text-[#66716A]"><p className="font-display text-base font-semibold text-[#191D1A]">Matplaneraren</p><p className="mt-1">Veckoplanering, recept och inköpslista. Dina val sparas lokalt på enheten.</p><a href="/privacy-policy.html" className="mt-2 inline-block underline underline-offset-2">Integritetspolicy</a></footer>
    {selectedRecipe && <div role="dialog" aria-modal="true" aria-labelledby="recipe-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6" onClick={() => setSelectedRecipe(null)}><div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between border-b border-[#E9ECE7] px-5 py-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#4B6B5A]">Recept</p><h2 id="recipe-title" className="font-display text-xl font-semibold">{selectedRecipe.title}</h2></div><button onClick={() => setSelectedRecipe(null)} aria-label="Stäng" className="rounded-full p-2 hover:bg-[#F0F3EF]"><X size={20}/></button></div><div className="p-5 sm:p-7"><p className="text-sm leading-relaxed text-[#525B55]">{selectedRecipe.subtitle}</p><p className="mt-3 flex items-center gap-2 text-xs text-[#66716A]"><Clock3 size={14}/>{selectedRecipe.prepMinutes} min · {selectedRecipe.difficulty}</p><div className="mt-6 grid gap-7 md:grid-cols-2"><div><h3 className="mb-3 font-semibold">Ingredienser</h3><ul className="space-y-2 text-sm">{selectedRecipe.ingredients.map((item, index) => <li key={index} className="flex justify-between gap-3 border-b border-[#EEF0EC] pb-2"><span>{item.name}</span><span className="shrink-0 text-xs text-[#66716A]">{item.amount} {item.unit}</span></li>)}</ul></div><div><h3 className="mb-3 font-semibold">Gör så här</h3><ol className="space-y-3 text-sm leading-relaxed">{selectedRecipe.steps.map((step, index) => <li key={index} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E9F0EC] text-xs font-semibold text-[#1B4332]">{index + 1}</span><span>{step}</span></li>)}</ol></div></div><div className="mt-6 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">Kontrollera alltid ingredienser och allergenmärkning på förpackningen. Receptinformationen är vägledande och garanterar inte frånvaro av allergener.</div></div></div></div>}
  </div>;
}
export default App;
