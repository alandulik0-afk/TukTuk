import { AllergenInfo } from '../types';

export const ALLERGENS: AllergenInfo[] = [
  {
    id: 'laktos',
    label: 'Laktos',
    shortNote: 'Byter ut till laktosfria mejeriprodukter',
  },
  {
    id: 'mjolkprotein',
    label: 'Mjölkprotein',
    shortNote: 'Helt mjölkfritt – väljer havre-/sojabaserat',
  },
  {
    id: 'gluten',
    label: 'Gluten',
    shortNote: 'Byter ut till glutenfria alternativ och gryn',
  },
  {
    id: 'notter',
    label: 'Nötter',
    shortNote: 'Inga trädnötter – ersätts med frön vid behov',
  },
  {
    id: 'jordnotter',
    label: 'Jordnötter',
    shortNote: 'Exkluderar jordnötter och jordnötssmör',
  },
  {
    id: 'agg',
    label: 'Ägg',
    shortNote: 'Tar bort alla rätter som innehåller ägg',
  },
  {
    id: 'fisk',
    label: 'Fisk',
    shortNote: 'Tar bort lax, torsk, tonfisk och makrill',
  },
  {
    id: 'skaldjur',
    label: 'Skaldjur',
    shortNote: 'Inga räkor, kräftor eller musslor',
  },
  {
    id: 'soja',
    label: 'Soja',
    shortNote: 'Tar bort tofu, edamame och sojasås',
  },
  {
    id: 'sesam',
    label: 'Sesam',
    shortNote: 'Exkluderar sesamfrön och tahini',
  },
];

export const ALLERGEN_LABEL: Record<string, string> = ALLERGENS.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<string, string>
);
