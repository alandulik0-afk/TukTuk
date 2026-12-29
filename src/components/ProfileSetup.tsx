import { useState } from 'react';
import { ArrowRight, Check, Plus, X } from 'lucide-react';
import {
  ActivityLevel,
  AllergenId,
  DietPreference,
  Gender,
  GoalType,
  NutritionTargets,
  SwedishStoreId,
  UserProfile,
} from '../types';
import { ALLERGENS } from '../data/allergens';
import { SWEDISH_STORES } from '../data/stores';
import {
  ACTIVITY_OPTIONS,
  countSafeRecipes,
  formatSvNumber,
  GOAL_OPTIONS,
} from '../utils/nutrition';

const HERO_IMAGE = '/src/assets/images/hero_nordic_table_1798533237739.jpg';

const DIET_OPTIONS: { id: DietPreference; label: string }[] = [
  { id: 'allt', label: 'Allt' },
  { id: 'pescatarisk', label: 'Pescatarisk' },
  { id: 'vegetarisk', label: 'Vegetarisk' },
  { id: 'vegansk', label: 'Vegansk' },
];

interface ProfileSetupProps {
  profile: UserProfile;
  targets: NutritionTargets;
  onChange: (next: UserProfile) => void;
  onGenerateMenu: () => void;
  onOpenExistingMenu: () => void;
  hasExistingMenu: boolean;
}

export function ProfileSetup({
  profile,
  targets,
  onChange,
  onGenerateMenu,
  onOpenExistingMenu,
  hasExistingMenu,
}: ProfileSetupProps) {
  const [customInput, setCustomInput] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const safeCounts = countSafeRecipes(profile);
  const totalSafe =
    safeCounts.frukost + safeCounts.lunch + safeCounts.middag + safeCounts.mellanmal;

  const updateField = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  const toggleAllergy = (id: AllergenId) => {
    const exists = profile.allergies.includes(id);
    const next = exists
      ? profile.allergies.filter((a) => a !== id)
      : [...profile.allergies, id];
    updateField('allergies', next);
  };

  const toggleStore = (id: SwedishStoreId) => {
    const exists = profile.stores.includes(id);
    if (exists && profile.stores.length === 1) {
      return; // Always keep at least 1 Swedish store selected
    }
    const next = exists
      ? profile.stores.filter((s) => s !== id)
      : [...profile.stores, id];
    updateField('stores', next);
  };

  const addCustomExcluded = () => {
    const cleaned = customInput.trim();
    if (!cleaned) return;
    if (
      profile.customExcluded.some(
        (item) => item.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      setCustomInput('');
      return;
    }
    updateField('customExcluded', [...profile.customExcluded, cleaned]);
    setCustomInput('');
  };

  const removeCustomExcluded = (word: string) => {
    updateField(
      'customExcluded',
      profile.customExcluded.filter((item) => item !== word)
    );
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Editorial Hero Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.12] font-semibold tracking-tight text-[#191D1A]">
              Veckomeny anpassad för att hålla vikten i balans
            </h1>
            <p className="text-base sm:text-[17px] leading-relaxed text-[#525B55] max-w-xl">
              Fyll i din vikt, ålder, längd och eventuella allergier. Välj sedan
              vilka svenska mataffärer du har nära så sätter vi ihop en komplett
              7-dagarsmeny med recept och inköpslista.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#installningar"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] transition-colors whitespace-nowrap"
              >
                Beräkna & skapa meny
                <ArrowRight className="w-4 h-4" />
              </a>
              {hasExistingMenu && (
                <button
                  type="button"
                  onClick={onOpenExistingMenu}
                  className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Visa min veckomeny
                </button>
              )}
            </div>
            <p className="text-xs text-[#525B55]">
              Baserad på Mifflin-St Jeor · Svensk kostmodell · Endast svenska matbutiker
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] lg:min-h-[340px] rounded-xl overflow-hidden bg-[#E9EFEA] border border-[#E2E6E0]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Uppdukat skandinaviskt bord med balanserade måltider: lax med färskpotatis, sallad med avokado och blåbär"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <p className="font-display text-2xl text-[#1B4332]">
                    Balanserad svensk vardagsmat
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width live KPI summary strip below hero */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E6E0] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E6E0]">
          <div className="p-5">
            <p className="text-xs text-[#525B55]">Dagligt energibehov</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#191D1A]">
              {formatSvNumber(targets.targetCalories)} <span className="text-sm font-normal text-[#525B55]">kcal</span>
            </p>
            <p className="mt-0.5 text-xs text-[#525B55]">
              {targets.deltaCalories === 0
                ? 'Exakt energibalans'
                : `${targets.deltaCalories > 0 ? '+' : ''}${formatSvNumber(targets.deltaCalories)} kcal från TDEE`}
            </p>
          </div>
          <div className="p-5 border-l lg:border-l-0 border-[#E2E6E0]">
            <p className="text-xs text-[#525B55]">Mål för protein & fiber</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#191D1A]">
              {formatSvNumber(targets.proteinGrams)} g <span className="text-sm font-normal text-[#525B55]">/ {targets.fiberGrams} g</span>
            </p>
            <p className="mt-0.5 text-xs text-[#525B55]">Mättar bra under hela dagen</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525B55]">Anpassade recept</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#191D1A]">
              {totalSafe} <span className="text-sm font-normal text-[#525B55]">st</span>
            </p>
            <p className="mt-0.5 text-xs text-[#525B55]">
              {profile.allergies.length === 0
                ? 'Inga allergier valda ännu'
                : `Säkra för ${profile.allergies.length} ${profile.allergies.length === 1 ? 'allergi' : 'allergier'}`}
            </p>
          </div>
          <div className="p-5 border-l lg:border-l-0 border-[#E2E6E0]">
            <p className="text-xs text-[#525B55]">Valda svenska butiker</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#191D1A]">
              {profile.stores.length} <span className="text-sm font-normal text-[#525B55]">st</span>
            </p>
            <p className="mt-0.5 text-xs text-[#525B55]">
              Endast svenska kedjor
            </p>
          </div>
        </div>
      </section>

      {/* Main Input Form + Sticky Summary */}
      <section
        id="installningar"
        className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-8 space-y-10">
          {/* 1. Kropp & Rörelse */}
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#191D1A]">
                1. Vikt, längd och ålder
              </h2>
              <p className="mt-1 text-sm text-[#525B55]">
                Vi använder dina värden för att räkna ut hur mycket energi du gör av
                med varje dag så att portionerna anpassas för att inte gå upp i vikt.
              </p>
            </div>

            {/* Gender & Goal segmented */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#191D1A]">
                  Biologiskt kön (för BMR-beräkning)
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F0F3EF] rounded-lg">
                  {(['kvinna', 'man'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateField('gender', g)}
                      className={`py-2 px-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                        profile.gender === g
                          ? 'bg-white text-[#191D1A] shadow-sm'
                          : 'text-[#525B55] hover:text-[#191D1A]'
                      }`}
                    >
                      {g === 'kvinna' ? 'Kvinna' : 'Man'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#191D1A]">
                  Kostinriktning
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#F0F3EF] rounded-lg">
                  {DIET_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('diet', opt.id)}
                      className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        profile.diet === opt.id
                          ? 'bg-white text-[#191D1A] shadow-sm'
                          : 'text-[#525B55] hover:text-[#191D1A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sliders + Numeric Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
              {/* Weight */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="weight-input" className="text-sm font-medium text-[#191D1A]">
                    Vikt
                  </label>
                  <div className="flex items-baseline gap-1">
                    <input
                      id="weight-input"
                      type="number"
                      min={35}
                      max={220}
                      step={0.5}
                      value={profile.weightKg || ''}
                      onChange={(e) => updateField('weightKg', Number(e.target.value))}
                      onBlur={(e) =>
                        updateField(
                          'weightKg',
                          Math.max(35, Math.min(220, Number(e.target.value) || 70))
                        )
                      }
                      className="w-16 text-right font-mono text-base font-semibold tabular-nums text-[#191D1A] bg-[#F7F8F6] border border-[#DCE1DA] rounded-md px-2 py-1 focus:outline-none focus:border-[#1B4332]"
                    />
                    <span className="text-xs text-[#525B55]">kg</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Vikt i kilogram"
                  min={40}
                  max={160}
                  step={1}
                  value={Math.min(160, Math.max(40, profile.weightKg || 70))}
                  onChange={(e) => updateField('weightKg', Number(e.target.value))}
                  className="w-full nordic-range"
                />
                <div className="flex justify-between text-[11px] text-[#525B55] tabular-nums">
                  <span>40 kg</span>
                  <span>160 kg</span>
                </div>
              </div>

              {/* Height */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="height-input" className="text-sm font-medium text-[#191D1A]">
                    Längd
                  </label>
                  <div className="flex items-baseline gap-1">
                    <input
                      id="height-input"
                      type="number"
                      min={0}
                      max={200}
                      value={Number.isFinite(profile.heightCm) ? profile.heightCm : 0}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') {
                          updateField('heightCm', 0);
                          return;
                        }
                        const parsed = Number(raw);
                        if (Number.isFinite(parsed)) {
                          updateField('heightCm', Math.max(0, Math.min(200, Math.round(parsed))));
                        }
                      }}
                      onBlur={(e) => {
                        const parsed = Number(e.target.value);
                        updateField(
                          'heightCm',
                          Number.isFinite(parsed)
                            ? Math.max(0, Math.min(200, Math.round(parsed)))
                            : 0
                        );
                      }}
                      className="w-16 text-right font-mono text-base font-semibold tabular-nums text-[#191D1A] bg-[#F7F8F6] border border-[#DCE1DA] rounded-md px-2 py-1 focus:outline-none focus:border-[#1B4332]"
                    />
                    <span className="text-xs text-[#525B55]">cm</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Längd i centimeter"
                  min={0}
                  max={200}
                  step={1}
                  value={Math.min(200, Math.max(0, Number.isFinite(profile.heightCm) ? profile.heightCm : 0))}
                  onChange={(e) => updateField('heightCm', Number(e.target.value))}
                  className="w-full nordic-range"
                />
                <div className="flex justify-between text-[11px] text-[#525B55] tabular-nums">
                  <span>0 cm</span>
                  <span>200 cm</span>
                </div>
              </div>

              {/* Age */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="age-input" className="text-sm font-medium text-[#191D1A]">
                    Ålder
                  </label>
                  <div className="flex items-baseline gap-1">
                    <input
                      id="age-input"
                      type="number"
                      min={0}
                      max={100}
                      value={Number.isFinite(profile.age) ? profile.age : 0}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') {
                          updateField('age', 0);
                          return;
                        }
                        const parsed = Number(raw);
                        if (Number.isFinite(parsed)) {
                          updateField('age', Math.max(0, Math.min(100, Math.round(parsed))));
                        }
                      }}
                      onBlur={(e) => {
                        const parsed = Number(e.target.value);
                        updateField(
                          'age',
                          Number.isFinite(parsed)
                            ? Math.max(0, Math.min(100, Math.round(parsed)))
                            : 0
                        );
                      }}
                      className="w-16 text-right font-mono text-base font-semibold tabular-nums text-[#191D1A] bg-[#F7F8F6] border border-[#DCE1DA] rounded-md px-2 py-1 focus:outline-none focus:border-[#1B4332]"
                    />
                    <span className="text-xs text-[#525B55]">år</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Ålder i år"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.min(100, Math.max(0, Number.isFinite(profile.age) ? profile.age : 0))}
                  onChange={(e) => updateField('age', Number(e.target.value))}
                  className="w-full nordic-range"
                />
                <div className="flex justify-between text-[11px] text-[#525B55] tabular-nums">
                  <span>0 år</span>
                  <span>100 år</span>
                </div>
              </div>
            </div>

            {/* Activity level */}
            <div className="space-y-2.5 pt-2 border-t border-[#ECEFE9]">
              <label className="block text-sm font-medium text-[#191D1A]">
                Hur aktiv är du i vardagen?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {ACTIVITY_OPTIONS.map((opt) => {
                  const active = profile.activity === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('activity', opt.id as ActivityLevel)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E9F0EC] border-[#1B4332] text-[#191D1A]'
                          : 'bg-[#F7F8F6] border-[#E2E6E0] text-[#525B55] hover:border-[#BFC7BC] hover:text-[#191D1A]'
                      }`}
                    >
                      <p className="text-sm font-medium text-[#191D1A]">{opt.label}</p>
                      <p className="mt-0.5 text-xs text-[#525B55] leading-snug">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Goal */}
            <div className="space-y-2.5 pt-2 border-t border-[#ECEFE9]">
              <label className="block text-sm font-medium text-[#191D1A]">
                Inriktning för viktbalans
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {GOAL_OPTIONS.map((opt) => {
                  const active = profile.goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('goal', opt.id as GoalType)}
                      className={`text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E9F0EC] border-[#1B4332]'
                          : 'bg-[#F7F8F6] border-[#E2E6E0] hover:border-[#BFC7BC]'
                      }`}
                    >
                      <p className="text-sm font-medium text-[#191D1A]">{opt.label}</p>
                      <p className="mt-1 text-xs text-[#525B55] leading-snug">
                        {opt.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Allergier & överkänslighet */}
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#191D1A]">
                2. Allergier & råvaror att undvika
              </h2>
              <p className="mt-1 text-sm text-[#525B55]">
                Markera dina allergier – recept med t.ex. laktos eller gluten byts
                automatiskt till säkra svenska ersättningsprodukter, och rätter som
                inte går att anpassa tas bort helt.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {ALLERGENS.map((allergen) => {
                const selected = profile.allergies.includes(allergen.id);
                return (
                  <button
                    key={allergen.id}
                    type="button"
                    onClick={() => toggleAllergy(allergen.id)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1B4332] border-[#1B4332] text-white'
                        : 'bg-white border-[#D9DFD7] text-[#191D1A] hover:bg-[#F0F3EF]'
                    }`}
                  >
                    <span className="truncate">{allergen.label}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {profile.allergies.length > 0 && (
              <p className="text-xs text-[#525B55] leading-relaxed">
                Aktiv anpassning:{' '}
                {profile.allergies
                  .map((id) => ALLERGENS.find((a) => a.id === id)?.shortNote)
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}

            {/* Custom exclusions */}
            <div className="pt-3 border-t border-[#ECEFE9] space-y-2.5">
              <label
                htmlFor="custom-exclude"
                className="block text-sm font-medium text-[#191D1A]"
              >
                Lägg till egna råvaror du vill undvika (valfritt)
              </label>
              <div className="flex gap-2">
                <input
                  id="custom-exclude"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomExcluded();
                    }
                  }}
                  placeholder="T.ex. koriander, avokado, fläsk, vitlök..."
                  className="flex-1 px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE1DA] rounded-lg text-[#191D1A] placeholder:text-[#7B847E] focus:outline-none focus:border-[#1B4332]"
                />
                <button
                  type="button"
                  onClick={addCustomExcluded}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#191D1A] bg-[#F0F3EF] border border-[#D9DFD7] rounded-lg hover:bg-[#E3E8E2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Lägg till
                </button>
              </div>
              {profile.customExcluded.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.customExcluded.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => removeCustomExcluded(word)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#191D1A] bg-[#F0F3EF] rounded-md hover:bg-[#E3E8E2] transition-colors cursor-pointer"
                    >
                      <span>{word}</span>
                      <X className="w-3.5 h-3.5 text-[#525B55]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 3. Svenska mataffärer */}
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#191D1A]">
                3. Svenska mataffärer du har nära
              </h2>
              <p className="mt-1 text-sm text-[#525B55]">
                Välj en eller flera butiker nära dig. Vi anpassar receptförslag,
                produktmärken och inköpslista – endast svenskägda och svenskdrivna
                dagligvarukedjor ingår.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SWEDISH_STORES.map((store) => {
                const selected = profile.stores.includes(store.id);
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => toggleStore(store.id)}
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-[#E9F0EC] border-[#1B4332]'
                        : 'bg-[#F7F8F6] border-[#E2E6E0] hover:border-[#BFC7BC]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-[#191D1A]">
                        {store.name}
                      </p>
                      <p className="text-xs text-[#525B55]">
                        {store.priceLabel} · {store.owner}
                      </p>
                      <p className="text-xs text-[#525B55] leading-snug pt-0.5">
                        {store.strength}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#1B4332] border-[#1B4332] text-white'
                          : 'bg-white border-[#C8CFC6]'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Veckobudget (hur mycket pengar du har till mat) */}
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#191D1A]">
                4. Hur mycket pengar har du till mat?
              </h2>
              <p className="mt-1 text-sm text-[#525B55]">
                Ange din matbudget per vecka i kronor. Om du väljer en lägre
                budget prioriterar menyn automatiskt billigare svenska recept och
                basvaror – välj 0 kr för ingen begränsning.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-2">
                  <label
                    htmlFor="budget-input"
                    className="text-sm font-medium text-[#191D1A]"
                  >
                    Veckobudget
                  </label>
                  <input
                    id="budget-input"
                    type="number"
                    min={0}
                    max={5000}
                    step={50}
                    value={Number.isFinite(profile.weeklyBudgetSek) ? profile.weeklyBudgetSek : 0}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        updateField('weeklyBudgetSek', 0);
                        return;
                      }
                      const parsed = Number(raw);
                      if (Number.isFinite(parsed)) {
                        updateField(
                          'weeklyBudgetSek',
                          Math.max(0, Math.min(5000, Math.round(parsed)))
                        );
                      }
                    }}
                    className="w-24 text-right font-mono text-base font-semibold tabular-nums text-[#191D1A] bg-[#F7F8F6] border border-[#DCE1DA] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#1B4332]"
                  />
                  <span className="text-sm text-[#525B55]">kr / vecka</span>
                </div>
                <p className="text-xs text-[#525B55] tabular-nums">
                  {profile.weeklyBudgetSek > 0
                    ? `Motsvarar ca ${formatSvNumber(Math.round(profile.weeklyBudgetSek / 7))} kr per dag`
                    : 'Ingen budgetgräns aktiv'}
                </p>
              </div>

              <input
                type="range"
                aria-label="Veckobudget i kronor"
                min={0}
                max={3000}
                step={50}
                value={Math.min(3000, Math.max(0, profile.weeklyBudgetSek || 0))}
                onChange={(e) => updateField('weeklyBudgetSek', Number(e.target.value))}
                className="w-full nordic-range"
              />
              <div className="flex justify-between text-[11px] text-[#525B55] tabular-nums">
                <span>0 kr (fri)</span>
                <span>1 500 kr</span>
                <span>3 000 kr</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { amount: 500, label: '500 kr' },
                  { amount: 750, label: '750 kr' },
                  { amount: 1000, label: '1 000 kr' },
                  { amount: 1500, label: '1 500 kr' },
                  { amount: 0, label: 'Ingen gräns' },
                ].map((preset) => {
                  const active = profile.weeklyBudgetSek === preset.amount;
                  return (
                    <button
                      key={preset.amount}
                      type="button"
                      onClick={() => updateField('weeklyBudgetSek', preset.amount)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1B4332] border-[#1B4332] text-white'
                          : 'bg-[#F7F8F6] border-[#DCE1DA] text-[#191D1A] hover:bg-[#EAEFEA]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Live Summary Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#525B55]">Din beräknade dagsbalans</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#191D1A]">
                {formatSvNumber(targets.targetCalories)}{' '}
                <span className="text-base font-normal text-[#525B55]">kcal/dag</span>
              </p>
              <p className="mt-1 text-xs text-[#525B55]">
                BMR {formatSvNumber(targets.bmr)} kcal · Total förbrukning (TDEE){' '}
                {formatSvNumber(targets.tdee)} kcal
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#ECEFE9] text-sm">
              <div className="flex justify-between">
                <span className="text-[#525B55]">Protein</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {formatSvNumber(targets.proteinGrams)} g
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525B55]">Kolhydrater</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {formatSvNumber(targets.carbsGrams)} g
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525B55]">Fett</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {formatSvNumber(targets.fatGrams)} g
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525B55]">Fiber (mål)</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {formatSvNumber(targets.fiberGrams)} g
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#525B55]">BMI (riktmärke)</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {formatSvNumber(targets.bmi, 1)} · {targets.bmiCategory}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525B55]">Veckobudget</span>
                <span className="font-mono font-medium tabular-nums text-[#191D1A]">
                  {profile.weeklyBudgetSek > 0
                    ? `${formatSvNumber(profile.weeklyBudgetSek)} kr`
                    : 'Fri budget'}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#525B55]">
                <span>Frukost / Lunch / Middag / Mellan</span>
                <span className="font-mono tabular-nums">
                  {targets.mealTargets.frukost} / {targets.mealTargets.lunch} /{' '}
                  {targets.mealTargets.middag} / {targets.mealTargets.mellanmal}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] space-y-2">
              <p className="text-xs font-medium text-[#191D1A]">
                Matchande recept per måltid
              </p>
              <p className="text-xs text-[#525B55] tabular-nums">
                Frukost {safeCounts.frukost} · Lunch {safeCounts.lunch} · Middag{' '}
                {safeCounts.middag} · Mellanmål {safeCounts.mellanmal}
              </p>
              {(safeCounts.frukost === 0 ||
                safeCounts.lunch === 0 ||
                safeCounts.middag === 0) && (
                <p className="text-xs text-[#9B2C2C] leading-snug pt-1">
                  Dina nuvarande filter är mycket snäva. Justera någon allergi eller
                  kostpreferens för att få full veckomeny.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onGenerateMenu}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium text-white bg-[#1B4332] rounded-lg hover:bg-[#143326] active:scale-[0.99] transition-all cursor-pointer"
            >
              Skapa min veckomeny
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] leading-relaxed text-[#525B55]">
              {profile.age < 18
                ? 'För barn och ungdomar under 18 år är beräkningen endast ett grovt riktmärke – växande kroppar har särskilda näringsbehov. Rådgör med BVC, elevhälsan eller vården vid behov.'
                : 'Beräkningen är en vägledning för friska vuxna. Kontrollera alltid innehållsförteckningen i butik vid svår matallergi.'}
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
