import { useState } from 'react';
import { Recipe } from '../types';
import { MEAL_TYPE_LABEL } from '../utils/nutrition';

interface RecipeVisualProps {
  recipe: Recipe;
  className?: string;
  aspectClass?: string;
}

const TONE_STYLES: Record<
  Recipe['accentTone'],
  { bg: string; ink: string; line: string }
> = {
  forest: {
    bg: 'bg-[#EBF0EC]',
    ink: 'text-[#1B4332]',
    line: 'text-[#849A8B]',
  },
  slate: {
    bg: 'bg-[#ECEFF1]',
    ink: 'text-[#2B3A42]',
    line: 'text-[#8B9AA3]',
  },
  oat: {
    bg: 'bg-[#F2EFE9]',
    ink: 'text-[#4A3F32]',
    line: 'text-[#A69B8D]',
  },
  berry: {
    bg: 'bg-[#F1ECEE]',
    ink: 'text-[#4A2E39]',
    line: 'text-[#A68C95]',
  },
  amber: {
    bg: 'bg-[#F3EFE6]',
    ink: 'text-[#523E24]',
    line: 'text-[#AC9A80]',
  },
};

/**
 * Renders either the generated dish photograph (with safe fallback)
 * or an intentional Nordic typographic recipe card visual.
 */
export function RecipeVisual({
  recipe,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: RecipeVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_STYLES[recipe.accentTone] ?? TONE_STYLES.forest;

  if (recipe.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#ECEFE9] ${aspectClass} ${className}`}>
        <img
          src={recipe.image}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-5 ${tone.bg} ${aspectClass} ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={`text-xs font-medium tracking-wide ${tone.ink} opacity-75`}>
          {MEAL_TYPE_LABEL[recipe.mealType]}
        </span>
        {/* Subtle Nordic botanical line ornament */}
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={`${tone.line} opacity-65 shrink-0`}
        >
          <path
            d="M18 30C18 20 18 12 28 6C28 16 24 23 18 24"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 30C18 23 15 17 8 13C8 20 12 24 18 25"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 30V16"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="space-y-1.5">
        <p className={`font-display text-xl leading-snug font-medium ${tone.ink} line-clamp-2`}>
          {recipe.title}
        </p>
        <p className={`font-mono text-xs tabular-nums ${tone.ink} opacity-70`}>
          {recipe.baseCalories} kcal · {recipe.protein} g protein · {recipe.prepMinutes} min
        </p>
      </div>
    </div>
  );
}
