import { useEffect, useMemo, useState } from 'react';
import { AppView, Header } from './components/Header';
import { ProfileSetup } from './components/ProfileSetup';
import { WeeklyMenuView } from './components/WeeklyMenuView';
import { RecipeLibraryView } from './components/RecipeLibraryView';
import { ShoppingListView } from './components/ShoppingListView';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { MealType, Recipe, UserProfile, WeeklyMenu } from './types';
import {
  calculateNutrition,
  generateWeeklyMenu,
  swapSingleMeal,
} from './utils/nutrition';

const STORAGE_KEYS = {
  profile: 'matbalans_profile_v1',
  menu: 'matbalans_menu_v1',
  checks: 'matbalans_shopping_checks_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  weightKg: 72,
  heightCm: 174,
  age: 32,
  gender: 'kvinna',
  activity: 'latt',
  goal: 'hall_vikten',
  diet: 'allt',
  allergies: ['laktos'],
  customExcluded: [],
  stores: ['ica_maxi', 'willys', 'coop'],
  weeklyBudgetSek: 1000,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = loadJson<Partial<UserProfile>>(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    return {
      ...DEFAULT_PROFILE,
      ...saved,
      weeklyBudgetSek:
        typeof saved.weeklyBudgetSek === 'number' && Number.isFinite(saved.weeklyBudgetSek)
          ? saved.weeklyBudgetSek
          : DEFAULT_PROFILE.weeklyBudgetSek,
    };
  });
  const [menu, setMenu] = useState<WeeklyMenu>(() => {
    const saved = loadJson<WeeklyMenu | null>(STORAGE_KEYS.menu, null);
    if (saved && Array.isArray(saved.days) && saved.days.length === 7) {
      return saved;
    }
    const initProfile = {
      ...DEFAULT_PROFILE,
      ...loadJson<Partial<UserProfile>>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
    };
    return generateWeeklyMenu(initProfile, 42);
  });
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>(() =>
    loadJson(STORAGE_KEYS.checks, {})
  );

  const [activeView, setActiveView] = useState<AppView>('profil');
  const [modalState, setModalState] = useState<{
    recipe: Recipe;
    portionScale: number;
    onSwap?: () => void;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const targets = useMemo(() => calculateNutrition(profile), [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menu));
    } catch {
      // Ignore storage quota errors
    }
  }, [menu]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checks, JSON.stringify(checkedKeys));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedKeys]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2800);
  };

  const handleGenerateMenu = () => {
    const nextMenu = generateWeeklyMenu(profile, Date.now());
    setMenu(nextMenu);
    setCheckedKeys({});
    setActiveView('meny');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Ny 7-dagarsmeny skapad utifrån dina uppgifter');
  };

  const handleSwapMeal = (dayIndex: number, mealType: MealType) => {
    setMenu((prev) => swapSingleMeal(prev, dayIndex, mealType, profile));
    showToast('Måltiden byttes ut');
  };

  const handleToggleCheck = (key: string) => {
    setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetChecks = () => {
    setCheckedKeys({});
    showToast('Alla bockar rensades');
  };

  const handleCopyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch {
      showToast('Kunde inte kopiera automatiskt');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#191D1A]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onGenerateMenu={handleGenerateMenu}
      />

      <main className="flex-1">
        {activeView === 'profil' && (
          <ProfileSetup
            profile={profile}
            targets={targets}
            onChange={setProfile}
            onGenerateMenu={handleGenerateMenu}
            onOpenExistingMenu={() => {
              setActiveView('meny');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            hasExistingMenu={menu.days.length === 7}
          />
        )}

        {activeView === 'meny' && (
          <WeeklyMenuView
            menu={menu}
            profile={profile}
            targets={targets}
            onRegenerate={handleGenerateMenu}
            onSwapMeal={handleSwapMeal}
            onSelectRecipe={(recipe, portionScale, swapAction) =>
              setModalState({ recipe, portionScale, onSwap: swapAction })
            }
            onOpenProfile={() => {
              setActiveView('profil');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenShoppingList={() => {
              setActiveView('inkopslista');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCopyText={handleCopyText}
          />
        )}

        {activeView === 'recept' && (
          <RecipeLibraryView
            profile={profile}
            targets={targets}
            onSelectRecipe={(recipe, portionScale) =>
              setModalState({ recipe, portionScale })
            }
          />
        )}

        {activeView === 'inkopslista' && (
          <ShoppingListView
            menu={menu}
            profile={profile}
            checkedKeys={checkedKeys}
            onToggleKey={handleToggleCheck}
            onResetChecks={handleResetChecks}
            onCopyText={handleCopyText}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E6E0] bg-white no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#525B55]">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-[#191D1A]">
              Matbalans
            </p>
            <p>
              Energibalans och svenska recept anpassade efter ICA, Coop, Willys,
              Hemköp, City Gross, Tempo, Handlar'n och Mathem.
            </p>
          </div>
          <p className="whitespace-nowrap">
            All data sparas lokalt i din webbläsare
          </p>
        </div>
      </footer>

      {modalState && (
        <RecipeDetailModal
          recipe={modalState.recipe}
          profile={profile}
          portionScale={modalState.portionScale}
          onClose={() => setModalState(null)}
          onSwap={modalState.onSwap}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 text-sm font-medium text-white bg-[#191D1A] rounded-lg shadow-lg whitespace-nowrap no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
