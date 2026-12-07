import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Radio, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  LampColor,
  LampSpec,
  SIGNAL_RULES,
  SignalCategory,
  SignalRuleEntry,
  SignalTerritory,
} from '../data/signals';
import { filterSignalRules, getSpeedTierSummary } from '../utils/opsLogic';
import { SignalVariantSvg } from './SignalSvg';

interface SignalGlossaryProps {
  onUseSignalInRadio: (signalName: string) => void;
}

const LAMP_COLORS: Array<{ color: LampColor; label: string; dotClass: string }> = [
  { color: 'G', label: 'Green', dotClass: 'bg-emerald-500 border-emerald-700' },
  { color: 'Y', label: 'Yellow', dotClass: 'bg-amber-400 border-amber-600' },
  { color: 'R', label: 'Red', dotClass: 'bg-red-500 border-red-700' },
  { color: 'W', label: 'Lunar / White', dotClass: 'bg-slate-100 border-slate-500' },
  { color: 'D', label: 'None / Off', dotClass: 'bg-slate-700 border-slate-900' },
];

const SPEED_LABEL_CLASS: Record<SignalRuleEntry['speedTier'], string> = {
  Normal: 'text-emerald-700 dark:text-emerald-400',
  Limited: 'text-sky-700 dark:text-sky-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Slow: 'text-orange-700 dark:text-orange-400',
  Restricted: 'text-red-700 dark:text-red-400',
  Stop: 'text-red-800 dark:text-red-400 font-semibold',
  Rule: 'text-slate-600 dark:text-slate-400',
};

export function SignalGlossary({ onUseSignalInRadio }: SignalGlossaryProps) {
  const [territory, setTerritory] = useState<SignalTerritory | 'all'>('all');
  const [category, setCategory] = useState<SignalCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showMatcher, setShowMatcher] = useState(false);
  const [head1, setHead1] = useState<LampSpec>({ color: 'D', flashing: false });
  const [head2, setHead2] = useState<LampSpec>({ color: 'D', flashing: false });
  const [head3, setHead3] = useState<LampSpec>({ color: 'D', flashing: false });
  const [selectedRule, setSelectedRule] = useState<SignalRuleEntry | null>(null);

  useEffect(() => {
    if (!selectedRule) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRule(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRule]);

  const activeLampFilter = useMemo(() => {
    const heads = [head1, head2, head3].filter((h) => h.color !== 'D');
    return heads;
  }, [head1, head2, head3]);

  const filteredRules = useMemo(
    () =>
      filterSignalRules(SIGNAL_RULES, {
        territory,
        category,
        query,
        lampFilter: showMatcher ? activeLampFilter : undefined,
      }),
    [territory, category, query, showMatcher, activeLampFilter]
  );

  const resetFilters = () => {
    setTerritory('all');
    setCategory('all');
    setQuery('');
    setHead1({ color: 'D', flashing: false });
    setHead2({ color: 'D', flashing: false });
    setHead3({ color: 'D', flashing: false });
  };

  return (
    <section aria-labelledby="signal-glossary-heading" className="space-y-6">
      {/* Header & Source Reference */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="max-w-2xl space-y-2">
          <h1 id="signal-glossary-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            CSX Signal Rules & Aspect Glossary
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Interactive reference for Standard/SCL/C&O (<span className="font-mono text-slate-800 dark:text-slate-100">12XX / C12XX</span>) and Former Conrail (<span className="font-mono text-slate-800 dark:text-slate-100">CR12XX</span>) signal indications. Radiating rays indicate flashing aspects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="/assets/aistudio/CSX_Signal_Rules_2_5049bafb.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Source Signal PDF</span>
            <ExternalLink className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </a>
        </div>
      </div>

      {/* Toolbar: Search, Territory Switch, Category Filter, Lamp Matcher Toggle */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <label htmlFor="signal-search-input" className="sr-only">
              Search signal rules, names, or indications
            </label>
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signal-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rule (1281-B), aspect (Slow Clear), or text..."
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear signal search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Territory Segmented Switch */}
            <div role="group" aria-label="Signal Territory" className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Lines' },
                  { id: 'standard', label: 'Standard / SCL & C&O' },
                  { id: 'conrail', label: 'Conrail (CR)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTerritory(tab.id)}
                  className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    territory === tab.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Lamp Aspect Matcher Toggle */}
            <button
              type="button"
              onClick={() => setShowMatcher((prev) => !prev)}
              aria-expanded={showMatcher}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                showMatcher
                  ? 'bg-blue-900 dark:bg-blue-700 text-white border-blue-900 dark:border-blue-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Lookup by Lamps</span>
            </button>
          </div>
        </div>

        {/* Category Filter Row + Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div role="group" aria-label="Rule Category" className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Entries' },
                { id: 'aspect', label: 'Signal Aspects' },
                { id: 'marker', label: 'Markers & Doll Arms' },
                { id: 'sign', label: 'Track Signs' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.id
                    ? 'bg-slate-900 dark:bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Showing <strong className="text-slate-800 dark:text-slate-100">{filteredRules.length}</strong> of {SIGNAL_RULES.length} rules
            </span>
            {(territory !== 'all' || category !== 'all' || query || (showMatcher && activeLampFilter.length > 0)) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-blue-800 dark:text-sky-400 hover:text-blue-950 dark:hover:text-sky-300 font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Lamp Aspect Matcher Panel */}
        <AnimatePresence initial={false}>
          {showMatcher && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Select lamp colors top-to-bottom as seen on a color-light mast to match the rule:
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setHead1({ color: 'D', flashing: false });
                    setHead2({ color: 'D', flashing: false });
                    setHead3({ color: 'D', flashing: false });
                  }}
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 underline"
                >
                  Clear Lamps
                </button>
              </div>
              <div className="flex flex-col xl:flex-row gap-3 items-stretch">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                  {[
                    { label: 'Top Head', state: head1, setState: setHead1 },
                    { label: 'Middle / 2nd Head', state: head2, setState: setHead2 },
                    { label: 'Bottom / 3rd Head', state: head3, setState: setHead3 },
                  ].map(({ label, state, setState }) => (
                    <div key={label} className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</span>
                        {state.color !== 'D' && (
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(state.flashing)}
                              onChange={(e) => setState({ ...state, flashing: e.target.checked })}
                              className="rounded border-slate-300 dark:border-slate-600 text-blue-800 focus:ring-blue-700"
                            />
                            <span>Flashing</span>
                          </label>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {LAMP_COLORS.map((opt) => (
                          <button
                            key={opt.color}
                            type="button"
                            onClick={() =>
                              setState({
                                color: opt.color,
                                flashing: opt.color === 'D' ? false : state.flashing,
                              })
                            }
                            aria-pressed={state.color === opt.color}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-colors active:scale-95 whitespace-nowrap ${
                              state.color === opt.color
                                ? 'bg-slate-900 dark:bg-blue-700 text-white border-slate-900 dark:border-blue-600'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full border ${opt.dotClass}`} aria-hidden="true" />
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Signal Mast Preview */}
                <div className="xl:w-32 shrink-0 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex flex-col items-center justify-center gap-1">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Preview</span>
                  {activeLampFilter.length > 0 ? (
                    <SignalVariantSvg variant={{ kind: 'color-light', lamps: activeLampFilter }} compact />
                  ) : (
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 text-center py-6">
                      Pick heads
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results Grid or Empty State */}
      {filteredRules.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">No matching signal aspects found</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your search text, switching territory to All Lines, or adjusting your lamp selection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-900 dark:bg-blue-700 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-600 transition-colors"
          >
            Reset Signal Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" data-testid="signal-grid">
          {filteredRules.map((rule) => {
            const previewVariants = rule.primaryVariants.slice(0, 3);
            const speedInfo = getSpeedTierSummary(rule.speedTier);
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => setSelectedRule(rule)}
                className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-blue-700 dark:hover:border-sky-500 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-sky-500"
              >
                <div className="space-y-3 w-full">
                  {/* Card Header: Unboxed metadata with middot separator */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{rule.ruleNumber}</span>
                        {rule.legacyRuleNumber && (
                          <>
                            <span aria-hidden="true">/</span>
                            <span>{rule.legacyRuleNumber}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">
                          {rule.territory === 'standard' ? 'Standard / SCL & C&O' : 'Former Conrail'}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
                        {rule.name}
                      </h2>
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap shrink-0 tabular-nums ${SPEED_LABEL_CLASS[rule.speedTier]}`}>
                      {speedInfo.shortLabel}
                    </span>
                  </div>

                  {/* Signal Visual Strip */}
                  <div className="bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-lg px-3 py-2 flex items-center justify-center gap-3 overflow-x-auto min-h-[108px] group-hover:border-slate-300 dark:group-hover:border-slate-600 transition-colors">
                    {previewVariants.map((variant, idx) => (
                      <SignalVariantSvg key={idx} variant={variant} compact />
                    ))}
                  </div>

                  {/* Indication Text */}
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {rule.indication}
                  </p>
                </div>

                <div className="flex items-center justify-between w-full pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {rule.primaryVariants.length +
                      (rule.dwarfVariants?.length ?? 0) +
                      (rule.legacyVariants?.length ?? 0)}{' '}
                    mast configuration
                    {rule.primaryVariants.length +
                      (rule.dwarfVariants?.length ?? 0) +
                      (rule.legacyVariants?.length ?? 0) ===
                    1
                      ? ''
                      : 's'}
                  </span>
                  <span className="font-medium text-blue-800 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
                    Inspect Rule &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal / Drawer */}
      <AnimatePresence>
        {selectedRule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signal-detail-title"
            onClick={() => setSelectedRule(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedRule.ruleNumber}</span>
                    {selectedRule.legacyRuleNumber && (
                      <>
                        <span aria-hidden="true">/</span>
                        <span>Legacy {selectedRule.legacyRuleNumber}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">
                      {selectedRule.territory === 'standard'
                        ? 'Standard New Installations, Former SCL & C&O'
                        : 'Former Conrail Lines'}
                    </span>
                  </div>
                  <h2 id="signal-detail-title" className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {selectedRule.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRule(null)}
                  aria-label="Close signal details"
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-95"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Indication & Notes */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide">Indication</h3>
                <p className="text-base text-slate-900 dark:text-slate-100 leading-relaxed">{selectedRule.indication}</p>
                {selectedRule.note && (
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                    <strong className="text-slate-900 dark:text-slate-100">Note: </strong>
                    {selectedRule.note}
                  </p>
                )}
                {selectedRule.requires && (
                  <p className="text-sm text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 rounded-lg p-3">
                    {selectedRule.requires}
                  </p>
                )}
              </div>

              {/* All Signal Variants */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Primary Aspects ({selectedRule.ruleNumber})
                  </h3>
                  <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex flex-wrap items-end gap-4">
                    {selectedRule.primaryVariants.map((v, i) => (
                      <SignalVariantSvg key={i} variant={v} />
                    ))}
                  </div>
                </div>

                {selectedRule.dwarfVariants && selectedRule.dwarfVariants.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Dwarf Signals</h3>
                    <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex flex-wrap items-end gap-4">
                      {selectedRule.dwarfVariants.map((v, i) => (
                        <SignalVariantSvg key={i} variant={v} />
                      ))}
                    </div>
                  </div>
                )}

                {selectedRule.legacyVariants && selectedRule.legacyVariants.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Legacy C&O ({selectedRule.legacyRuleNumber})
                    </h3>
                    <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex flex-wrap items-end gap-4">
                      {selectedRule.legacyVariants.map((v, i) => (
                        <SignalVariantSvg key={i} variant={v} />
                      ))}
                      {selectedRule.legacyDwarfVariants?.map((v, i) => (
                        <SignalVariantSvg key={`ld-${i}`} variant={v} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Speed: <strong className="text-slate-800 dark:text-slate-200">{getSpeedTierSummary(selectedRule.speedTier).detail}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRule(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors active:scale-[0.98]"
                  >
                    Close
                  </button>
                  {selectedRule.category === 'aspect' && (
                    <button
                      type="button"
                      onClick={() => {
                        const formattedName = selectedRule.name
                          .toLowerCase()
                          .replace(/\b\w/g, (ch) => ch.toUpperCase());
                        onUseSignalInRadio(formattedName);
                        setSelectedRule(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-900 dark:bg-blue-700 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-600 transition-all active:scale-[0.98]"
                    >
                      <Radio className="w-4 h-4" />
                      <span>Use in Radio Call-In</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
