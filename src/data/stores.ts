import { StoreInfo, SwedishStoreId } from '../types';

/**
 * Endast svenskägda och svenskdrivna dagligvarukedjor.
 */
export const SWEDISH_STORES: StoreInfo[] = [
  {
    id: 'ica_maxi',
    name: 'ICA Maxi / Kvantum',
    chain: 'ICA',
    owner: 'ICA Gruppen (Sverige)',
    priceLevel: 2,
    priceLabel: 'Bra prisnivå',
    strength: 'Störst sortiment av allergianpassat och färska råvaror.',
    privateLabel: 'ICA, ICA Basic, ICA I love eco, ICA Gott liv',
    assortmentScore: 10,
    priceMultiplier: 0.98,
  },
  {
    id: 'ica_nara',
    name: 'ICA Nära / Supermarket',
    chain: 'ICA',
    owner: 'ICA Gruppen (Sverige)',
    priceLevel: 3,
    priceLabel: 'Närbutikspris',
    strength: 'Snabb vardagshandling nära hemmet med basvaror.',
    privateLabel: 'ICA, ICA Basic, ICA I love eco',
    assortmentScore: 8,
    priceMultiplier: 1.07,
  },
  {
    id: 'willys',
    name: 'Willys / Willys Hemma',
    chain: 'Willys',
    owner: 'Axfood (Sverige)',
    priceLevel: 1,
    priceLabel: 'Lågpris',
    strength: 'Lägst totalkostnad på veckohandlingen och bra frysutbud.',
    privateLabel: 'Garant, Eldorado, Fixa',
    assortmentScore: 9,
    priceMultiplier: 0.90,
  },
  {
    id: 'coop',
    name: 'Coop',
    chain: 'Coop',
    owner: 'Kooperativa Förbundet (Sverige)',
    priceLevel: 2,
    priceLabel: 'Mellanklass',
    strength: 'Starkt ekologiskt utbud och vegetariska alternativ.',
    privateLabel: 'Coop, Änglamark, X:-tra',
    assortmentScore: 8,
    priceMultiplier: 1.04,
  },
  {
    id: 'stora_coop',
    name: 'Stora Coop',
    chain: 'Coop',
    owner: 'Kooperativa Förbundet (Sverige)',
    priceLevel: 2,
    priceLabel: 'Bra prisnivå',
    strength: 'Brett storpackssortiment och stor fri-från-avdelning.',
    privateLabel: 'Coop, Änglamark, X:-tra',
    assortmentScore: 10,
    priceMultiplier: 0.97,
  },
  {
    id: 'hemkop',
    name: 'Hemköp',
    chain: 'Hemköp',
    owner: 'Axfood (Sverige)',
    priceLevel: 3,
    priceLabel: 'Mellan / närbutik',
    strength: 'Fräsch frukt & grönt och stort utbud av Garant-produkter.',
    privateLabel: 'Garant, Hemköp, Eldorado',
    assortmentScore: 8,
    priceMultiplier: 1.06,
  },
  {
    id: 'city_gross',
    name: 'City Gross',
    chain: 'City Gross',
    owner: 'Axfood / Bergendahls (Sverige)',
    priceLevel: 2,
    priceLabel: 'Bra prisnivå',
    strength: 'Eget styckeri, svenskt kött och rejäla förpackningar.',
    privateLabel: 'Favorit, Budget',
    assortmentScore: 9,
    priceMultiplier: 0.95,
  },
  {
    id: 'tempo',
    name: 'Tempo',
    chain: 'Tempo',
    owner: 'Axfood (Sverige)',
    priceLevel: 3,
    priceLabel: 'Närbutikspris',
    strength: 'Smidiga svenska kvartersbutiker med dagliga basvaror.',
    privateLabel: 'Garant, Eldorado',
    assortmentScore: 6,
    priceMultiplier: 1.11,
  },
  {
    id: 'handlarn',
    name: 'Handlar\'n',
    chain: 'Handlar\'n',
    owner: 'Axfood (Sverige)',
    priceLevel: 3,
    priceLabel: 'Lokal butik',
    strength: 'Vanlig i mindre orter och på landsbygden över hela Sverige.',
    privateLabel: 'Garant, Eldorado',
    assortmentScore: 6,
    priceMultiplier: 1.12,
  },
  {
    id: 'mathem',
    name: 'Mathem',
    chain: 'Mathem',
    owner: 'Mathem i Sverige AB',
    priceLevel: 3,
    priceLabel: 'Hemleverans',
    strength: 'Smidig hemleverans direkt till dörren med fullt allergifilter.',
    privateLabel: 'Garant, Clas Ohlson-samarbeten & svenska gårdsmärken',
    assortmentScore: 9,
    priceMultiplier: 1.08,
  },
];

export const STORE_BY_ID: Record<SwedishStoreId, StoreInfo> = SWEDISH_STORES.reduce(
  (acc, store) => {
    acc[store.id] = store;
    return acc;
  },
  {} as Record<SwedishStoreId, StoreInfo>
);

export function getStoreChainKey(
  id: SwedishStoreId
): 'ica' | 'coop' | 'willys' | 'hemkop' | 'city_gross' | 'tempo' | 'handlarn' | 'mathem' {
  switch (id) {
    case 'ica_nara':
    case 'ica_maxi':
      return 'ica';
    case 'coop':
    case 'stora_coop':
      return 'coop';
    case 'willys':
      return 'willys';
    case 'hemkop':
      return 'hemkop';
    case 'city_gross':
      return 'city_gross';
    case 'tempo':
      return 'tempo';
    case 'handlarn':
      return 'handlarn';
    case 'mathem':
      return 'mathem';
  }
}

export function getCheapestSelectedStore(selected: SwedishStoreId[]): StoreInfo {
  const list = selected.length > 0 ? selected.map((id) => STORE_BY_ID[id]) : [STORE_BY_ID.ica_maxi];
  return [...list].sort((a, b) => a.priceMultiplier - b.priceMultiplier)[0];
}

export function getBroadestSelectedStore(selected: SwedishStoreId[]): StoreInfo {
  const list = selected.length > 0 ? selected.map((id) => STORE_BY_ID[id]) : [STORE_BY_ID.ica_maxi];
  return [...list].sort((a, b) => b.assortmentScore - a.assortmentScore)[0];
}
