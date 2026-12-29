import { useState } from 'react';
import { Recipe } from '../types';
const MEAL_LABEL: Record<Recipe['mealType'], string> = { frukost: 'Frukost', lunch: 'Lunch', middag: 'Middag', mellanmal: 'Mellanmål' };
interface RecipeVisualProps { recipe: Recipe; className?: string; aspectClass?: string; }
const TONE_STYLES: Record<Recipe['accentTone'], { bg: string; ink: string; line: string }> = {
  forest: { bg: 'bg-[#EBF0EC]', ink: 'text-[#1B4332]', line: 'text-[#849A8B]' },
  slate: { bg: 'bg-[#ECEFF1]', ink: 'text-[#2B3A42]', line: 'text-[#8B9AA3]' },
  oat: { bg: 'bg-[#F2EFE9]', ink: 'text-[#4A3F32]', line: 'text-[#A69B8D]' },
  berry: { bg: 'bg-[#F1ECEE]', ink: 'text-[#4A2E39]', line: 'text-[#A68C95]' },
  amber: { bg: 'bg-[#F3EFE6]', ink: 'text-[#523E24]', line: 'text-[#AC9A80]' },
};
export function RecipeVisual({ recipe, className = '', aspectClass = 'aspect-[4/3]' }: RecipeVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_STYLES[recipe.accentTone] ?? TONE_STYLES.forest;
  if (recipe.image && !imgFailed) return <div className={'relative overflow-hidden bg-[#ECEFE9] ' + aspectClass + ' ' + className}><img src={recipe.image} alt={recipe.title} loading="lazy" onError={() => setImgFailed(true)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" /></div>;
  return <div className={'relative flex flex-col justify-between overflow-hidden p-5 ' + tone.bg + ' ' + aspectClass + ' ' + className}><div className="flex items-start justify-between gap-4"><span className={'text-xs font-medium tracking-wide ' + tone.ink}>{MEAL_LABEL[recipe.mealType]}</span><svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true" className={tone.line}><path d="M18 30C18 20 18 12 28 6C28 16 24 23 18 24M18 30C18 23 15 17 8 13C8 20 12 24 18 25M18 30V16" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div><p className={'line-clamp-2 font-display text-xl font-medium leading-snug ' + tone.ink}>{recipe.title}</p><p className={'mt-2 text-xs ' + tone.ink}>{recipe.prepMinutes} minuters tillagning</p></div></div>;
}
