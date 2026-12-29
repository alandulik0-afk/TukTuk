import { useMemo, useState } from 'react';
import { Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { ShoppingListItem, UserProfile, WeeklyMenu } from '../types';
import {
  getBroadestSelectedStore,
  getCheapestSelectedStore,
  STORE_BY_ID,
} from '../data/stores';
import {
  AISLE_ORDER,
  buildShoppingList,
  DAY_NAMES,
  formatSvNumber,
} from '../utils/nutrition';

interface ShoppingListViewProps {
  menu: WeeklyMenu;
  profile: UserProfile;
  checkedKeys: Record<string, boolean>;
  onToggleKey: (key: string) => void;
  onResetChecks: () => void;
  onCopyText: (text: string, message: string) => void;
}

export function ShoppingListView({
  menu,
  profile,
  checkedKeys,
  onToggleKey,
  onResetChecks,
  onCopyText,
}: ShoppingListViewProps) {
  const [scope, setScope] = useState<number | 'all'>('all');

  const { items, estimatedTotalSek } = useMemo(
    () => buildShoppingList(menu, profile, scope),
    [menu, profile, scope]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, ShoppingListItem[]>();
    for (const aisle of AISLE_ORDER) {
      const list = items.filter((item) => item.aisle === aisle);
      if (list.length > 0) map.set(aisle, list);
    }
    return map;
  }, [items]);

  const cheapestStore = getCheapestSelectedStore(profile.stores);
  const broadestStore = getBroadestSelectedStore(profile.stores);
  const checkedCount = items.filter((item) => checkedKeys[item.key]).length;

  const copyList = () => {
    const lines: string[] = [
      `Inköpslista – ${scope === 'all' ? 'Hela veckan' : DAY_NAMES[scope]}`,
      `Rekommenderad svensk butik: ${cheapestStore.name} (ca ${formatSvNumber(estimatedTotalSek)} kr)`,
      '',
    ];
    grouped.forEach((list, aisle) => {
      lines.push(aisle);
      list.forEach((item) => {
        const mark = checkedKeys[item.key] ? '[x]' : '[ ]';
        lines.push(
          `  ${mark} ${item.name} — ${formatSvNumber(item.totalAmount, 1)} ${item.unit}`
        );
      });
      lines.push('');
    });
    onCopyText(lines.join('\n'), 'Inköpslistan kopierades till urklipp');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#191D1A]">
            Inköpslista för svenska butiker
          </h1>
          <p className="text-sm text-[#525B55]">
            {checkedCount} / {items.length} varor avbockade · Sorterad efter
            avdelning i svensk matbutik
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
          <button
            type="button"
            onClick={onResetChecks}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Rensa bockar
          </button>
          <button
            type="button"
            onClick={copyList}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            Kopiera
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#191D1A] bg-white border border-[#D4DAD2] rounded-lg hover:bg-[#F0F3EF] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Skriv ut
          </button>
        </div>
      </div>

      {/* Scope Tabs */}
      <div className="overflow-x-auto pb-1 no-print">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EAEFEA] rounded-xl">
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              scope === 'all'
                ? 'bg-white text-[#191D1A] shadow-sm'
                : 'text-[#525B55] hover:text-[#191D1A]'
            }`}
          >
            Hela veckan
          </button>
          {DAY_NAMES.map((day, idx) => (
            <button
              key={day}
              type="button"
              onClick={() => setScope(idx)}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                scope === idx
                  ? 'bg-white text-[#191D1A] shadow-sm'
                  : 'text-[#525B55] hover:text-[#191D1A]'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Aisle-grouped checklist */}
        <div className="lg:col-span-8 space-y-6">
          {items.length === 0 ? (
            <div className="bg-white border border-[#E2E6E0] rounded-xl p-8 text-sm text-[#525B55]">
              Inga ingredienser att visa ännu. Skapa en veckomeny först.
            </div>
          ) : (
            Array.from(grouped.entries()).map(([aisle, list]) => (
              <section
                key={aisle}
                className="bg-white border border-[#E2E6E0] rounded-xl overflow-hidden print-break-inside-avoid"
              >
                <div className="px-5 py-3.5 bg-[#F7F8F6] border-b border-[#E2E6E0] flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#191D1A]">
                    {aisle}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[#525B55]">
                    {list.length} {list.length === 1 ? 'vara' : 'varor'}
                  </span>
                </div>

                <ul className="divide-y divide-[#ECEFE9]">
                  {list.map((item) => {
                    const checked = Boolean(checkedKeys[item.key]);
                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          onClick={() => onToggleKey(item.key)}
                          className="w-full px-5 py-3.5 flex items-start gap-3.5 text-left hover:bg-[#FAFBF9] transition-colors cursor-pointer"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#1B4332] border-[#1B4332] text-white'
                                : 'bg-white border-[#C8CFC6]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-4">
                              <span
                                className={`text-sm font-medium ${
                                  checked
                                    ? 'line-through text-[#7B847E]'
                                    : 'text-[#191D1A]'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="font-mono text-xs tabular-nums text-[#525B55] whitespace-nowrap shrink-0">
                                {formatSvNumber(item.totalAmount, 1)} {item.unit}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#525B55]">
                              ca {item.approxPriceSek} kr
                              {item.storeTip ? ` · ${item.storeTip}` : ''}
                              {item.swapNote ? ' · Allergibyte' : ''}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>

        {/* Swedish Store Comparison Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E2E6E0] rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs text-[#525B55]">
                Uppskattad kostnad ({scope === 'all' ? '7 dagar' : DAY_NAMES[scope]})
              </p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#191D1A]">
                {formatSvNumber(estimatedTotalSek)}{' '}
                <span className="text-base font-normal text-[#525B55]">kr</span>
              </p>
              <p className="mt-1 text-xs text-[#525B55]">
                Beräknad efter {cheapestStore.name} (ungefärligt riktvärde)
              </p>

              {profile.weeklyBudgetSek > 0 && (() => {
                const targetBudget =
                  scope === 'all'
                    ? profile.weeklyBudgetSek
                    : Math.round(profile.weeklyBudgetSek / 7);
                const diff = targetBudget - estimatedTotalSek;
                const pct = Math.min(100, Math.round((estimatedTotalSek / targetBudget) * 100));
                const isOver = diff < 0;
                return (
                  <div className="mt-4 pt-4 border-t border-[#ECEFE9] space-y-2">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-[#191D1A]">
                        Budget ({scope === 'all' ? 'vecka' : 'dag'})
                      </span>
                      <span className="font-mono tabular-nums text-[#525B55]">
                        {formatSvNumber(targetBudget)} kr
                      </span>
                    </div>
                    <div className="h-2 bg-[#ECEFE9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver ? 'bg-[#9B2C2C]' : 'bg-[#1B4332]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p
                      className={`text-xs font-medium ${
                        isOver ? 'text-[#9B2C2C]' : 'text-[#1B4332]'
                      }`}
                    >
                      {isOver
                        ? `${formatSvNumber(Math.abs(diff))} kr över budget`
                        : `Inom budget · ${formatSvNumber(diff)} kr kvar`}
                    </p>
                  </div>
                );
              })()}
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] space-y-2.5 text-sm">
              <p className="font-medium text-[#191D1A]">Dina valda svenska butiker</p>
              <ul className="space-y-3">
                {profile.stores.map((id) => {
                  const s = STORE_BY_ID[id];
                  const est = Math.round(
                    (estimatedTotalSek / cheapestStore.priceMultiplier) *
                      s.priceMultiplier
                  );
                  const targetBudget =
                    scope === 'all'
                      ? profile.weeklyBudgetSek
                      : Math.round(profile.weeklyBudgetSek / 7);
                  const withinBudget = targetBudget > 0 && est <= targetBudget;
                  return (
                    <li
                      key={id}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-[#191D1A]">
                          {s.name}
                          {id === cheapestStore.id && ' · Lägst pris'}
                        </p>
                        <p className="text-[#525B55]">
                          {s.privateLabel}
                          {targetBudget > 0 &&
                            (withinBudget ? ' · Inom budget' : ' · Över budget')}
                        </p>
                      </div>
                      <span className="font-mono font-medium tabular-nums text-[#191D1A] whitespace-nowrap shrink-0">
                        ~{formatSvNumber(est)} kr
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] text-xs text-[#525B55] leading-relaxed">
              <strong className="text-[#191D1A]">Tips för allergivaror:</strong>{' '}
              {broadestStore.name} har oftast bredast utbud av laktos-, mjölk- och
              glutenfria alternativ i en och samma handling.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
