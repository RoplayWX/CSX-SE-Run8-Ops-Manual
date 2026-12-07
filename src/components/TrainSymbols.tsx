import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Radio,
  RotateCcw,
  Search,
  TrainFront,
  X,
} from 'lucide-react';
import { SYMBOL_SERIES_MAP, SYMBOL_SERIES_META, SymbolSeriesCode, TrainSymbolEntry } from '../data/trainSymbols';
import { TRAIN_SYMBOLS } from '../data/trainSymbolsData';
import {
  extractStateCodes,
  filterTrainSymbols,
  normalizeRailroadGroup,
  SymbolFrequencyBucket,
  SymbolStatusFilter,
} from '../utils/opsLogic';

interface TrainSymbolsProps {
  onUseSymbolInRadio?: (trainSymbol: string) => void;
}

const PAGE_SIZE = 60;

export const TrainSymbols: React.FC<TrainSymbolsProps> = ({ onUseSymbolInRadio }) => {
  const [selectedSeries, setSelectedSeries] = useState<SymbolSeriesCode | 'all'>('all');
  const [subSeries, setSubSeries] = useState<string>('all');
  const [frequency, setFrequency] = useState<SymbolFrequencyBucket>('all');
  const [status, setStatus] = useState<SymbolStatusFilter>('all');
  const [railroad, setRailroad] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [activeEntry, setActiveEntry] = useState<TrainSymbolEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const seriesCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const entry of TRAIN_SYMBOLS) {
      counts[entry.series] = (counts[entry.series] ?? 0) + 1;
    }
    return counts;
  }, []);

  const subSeriesOptions = useMemo(() => {
    if (selectedSeries === 'all') return [];
    const seen = new Set<string>();
    for (const entry of TRAIN_SYMBOLS) {
      if (entry.series === selectedSeries && entry.subSeries) {
        seen.add(entry.subSeries);
      }
    }
    return [...seen];
  }, [selectedSeries]);

  const railroadOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const entry of TRAIN_SYMBOLS) {
      if (selectedSeries !== 'all' && entry.series !== selectedSeries) continue;
      const group = normalizeRailroadGroup(entry.railroad);
      if (group) seen.add(group);
    }
    return [...seen].sort((a, b) => a.localeCompare(b));
  }, [selectedSeries]);

  const stateOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const entry of TRAIN_SYMBOLS) {
      if (selectedSeries !== 'all' && entry.series !== selectedSeries) continue;
      for (const st of extractStateCodes(entry.origin, entry.destination)) {
        seen.add(st);
      }
    }
    return [...seen].sort();
  }, [selectedSeries]);

  const filtered = useMemo(
    () =>
      filterTrainSymbols(TRAIN_SYMBOLS, {
        series: selectedSeries,
        subSeries,
        frequency,
        status,
        railroad,
        state: stateFilter,
        query,
      }),
    [selectedSeries, subSeries, frequency, status, railroad, stateFilter, query]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useEffect(() => {
    setPage(1);
  }, [selectedSeries, subSeries, frequency, status, railroad, stateFilter, query]);

  useEffect(() => {
    if (!activeEntry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEntry(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry]);

  const selectSeries = (code: SymbolSeriesCode | 'all') => {
    setSelectedSeries(code);
    setSubSeries('all');
    setRailroad('all');
  };

  const resetFilters = () => {
    setSelectedSeries('all');
    setSubSeries('all');
    setFrequency('all');
    setStatus('all');
    setRailroad('all');
    setStateFilter('all');
    setQuery('');
    setPage(1);
  };

  const hasFilters =
    selectedSeries !== 'all' ||
    subSeries !== 'all' ||
    frequency !== 'all' ||
    status !== 'all' ||
    railroad !== 'all' ||
    stateFilter !== 'all' ||
    query.trim().length > 0;

  const activeSeriesMeta = selectedSeries === 'all' ? null : SYMBOL_SERIES_MAP[selectedSeries];

  const handleCopyEntry = (entry: TrainSymbolEntry) => {
    const parts = [
      entry.symbol,
      entry.railroad ? `[${entry.railroad}]` : '',
      `${entry.origin || 'Varies'} -> ${entry.destination || 'Varies'}`,
      entry.frequency ? `(${entry.frequency})` : '',
      entry.notes,
      entry.formerSymbol ? `[${entry.formerSymbol}]` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    void navigator.clipboard?.writeText(parts).catch(() => {});
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const formatCallSign = (entry: TrainSymbolEntry) => {
    return entry.railroad ? entry.symbol : `CSXT ${entry.symbol}`;
  };

  return (
    <section aria-labelledby="train-symbols-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-3xl">
          <h1
            id="train-symbols-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            CSX Train Symbols &amp; Assignments
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Systemwide CSX &amp; foreign-line symbol directory ({TRAIN_SYMBOLS.length.toLocaleString()} schedules across{' '}
            {SYMBOL_SERIES_META.length} series). Search by symbol, terminal, former ID, railroad, state, or schedule.
          </p>
        </div>
        <a
          href="https://railroadfan.com/wiki/index.php/CSX_Train_Symbols"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors active:scale-[0.98] shrink-0"
        >
          <span>RailroadFan Symbols Wiki</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Series Selector Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Filter by Symbol Series
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {SYMBOL_SERIES_META.length} series · {TRAIN_SYMBOLS.length.toLocaleString()} entries
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Symbol Series">
          <button
            type="button"
            onClick={() => selectSeries('all')}
            aria-pressed={selectedSeries === 'all'}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all active:scale-95 ${
              selectedSeries === 'all'
                ? 'bg-blue-900 dark:bg-blue-700 text-white border-blue-900 dark:border-blue-700 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Series ({TRAIN_SYMBOLS.length.toLocaleString()})
          </button>
          {SYMBOL_SERIES_META.map((meta) => {
            const active = selectedSeries === meta.code;
            const count = seriesCounts[meta.code] ?? 0;
            return (
              <button
                key={meta.code}
                type="button"
                onClick={() => selectSeries(meta.code)}
                aria-pressed={active}
                title={meta.title}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all active:scale-95 ${
                  active
                    ? 'bg-blue-900 dark:bg-blue-700 text-white border-blue-900 dark:border-blue-700 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`font-mono font-bold ${
                    active ? 'text-amber-300' : 'text-blue-900 dark:text-sky-400'
                  }`}
                >
                  {meta.code}
                </span>
                <span>{meta.shortTitle}</span>
                <span className={`text-[11px] ${active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Series Info Banner + Sub-series Tabs */}
        <AnimatePresence initial={false}>
          {activeSeriesMeta && (
            <motion.div
              key={activeSeriesMeta.code}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-lg border border-blue-200/80 dark:border-sky-800/60 bg-blue-50/70 dark:bg-sky-950/30 p-3.5 space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {activeSeriesMeta.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {activeSeriesMeta.description}
                </div>
              </div>
              {activeSeriesMeta.excludedNote && (
                <div className="text-xs font-mono text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-md px-2.5 py-1.5">
                  {activeSeriesMeta.excludedNote}
                </div>
              )}
              {subSeriesOptions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-blue-200/60 dark:border-sky-800/40">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                    Block:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubSeries('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      subSeries === 'all'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                    }`}
                  >
                    All {activeSeriesMeta.code}-Series
                  </button>
                  {subSeriesOptions.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSubSeries(sub)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        subSeries === sub
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Faceted Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-1">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <label htmlFor="symbol-search" className="sr-only">
              Search symbols, origins, destinations, former symbols, or notes
            </label>
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="symbol-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symbol (I032), yard (Waycross), former (D705), or notes..."
              className="w-full pl-10 pr-9 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-900/20 dark:focus:ring-sky-500/30 focus:border-blue-900 dark:focus:border-sky-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear symbol search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="symbol-frequency" className="sr-only">
              Schedule / Frequency
            </label>
            <select
              id="symbol-frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as SymbolFrequencyBucket)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-900/20 dark:focus:ring-sky-500/30"
            >
              <option value="all">All Schedules</option>
              <option value="daily">Daily</option>
              <option value="as-needed">As Needed</option>
              <option value="scheduled">Specific Days / Weekly</option>
              <option value="abolished">Abolished / Inactive</option>
              <option value="unspecified">Unspecified</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="symbol-state" className="sr-only">
              State or Province
            </label>
            <select
              id="symbol-state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-900/20 dark:focus:ring-sky-500/30"
            >
              <option value="all">All States ({stateOptions.length})</option>
              {stateOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex gap-2">
            {railroadOptions.length > 0 ? (
              <div className="flex-1 min-w-0">
                <label htmlFor="symbol-railroad" className="sr-only">
                  Foreign Railroad
                </label>
                <select
                  id="symbol-railroad"
                  value={railroad}
                  onChange={(e) => setRailroad(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-900/20 dark:focus:ring-sky-500/30"
                >
                  <option value="all">All Railroads ({railroadOptions.length})</option>
                  {railroadOptions.map((rr) => (
                    <option key={rr} value={rr}>
                      {rr}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex-1 min-w-0">
                <label htmlFor="symbol-status" className="sr-only">
                  Status
                </label>
                <select
                  id="symbol-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SymbolStatusFilter)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-900/20 dark:focus:ring-sky-500/30"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="abolished">Abolished / Inactive</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Status Bar & Pagination Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {filtered.length === 0 ? (
                '0 matching symbols'
              ) : (
                <>
                  Showing{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}
                  </strong>{' '}
                  of <strong className="text-slate-800 dark:text-slate-200">{filtered.length.toLocaleString()}</strong>{' '}
                  symbols
                </>
              )}
            </span>
            {railroadOptions.length > 0 && (
              <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800/60">
                {(['all', 'active', 'abolished'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      status === st
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {st === 'all' ? 'All' : st === 'active' ? 'Active' : 'Abolished'}
                  </button>
                ))}
              </div>
            )}
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-blue-900 dark:text-sky-400 font-medium hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-medium text-slate-700 dark:text-slate-300">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <TrainFront className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500" />
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            No train symbols match those filters.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try clearing the state, schedule, or search text, or switch back to All Series.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-sm font-medium bg-blue-900 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-800 dark:hover:bg-blue-600 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Ledger Table */}
          <div className="hidden md:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-28">Symbol</th>
                  <th className="py-3 px-3 w-44">Series / Carrier</th>
                  <th className="py-3 px-3">
                    {activeSeriesMeta
                      ? `${activeSeriesMeta.originLabel} → ${activeSeriesMeta.destinationLabel}`
                      : 'Origin / Based In → Destination / Works To'}
                  </th>
                  <th className="py-3 px-3 w-36">Frequency</th>
                  <th className="py-3 px-3">Notes &amp; Former</th>
                  <th className="py-3 px-4 w-28 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {pagedEntries.map((entry) => {
                  const meta = SYMBOL_SERIES_MAP[entry.series];
                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setActiveEntry(entry)}
                      className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 align-top">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`font-mono font-bold text-sm ${
                              entry.abolished
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-blue-900 dark:text-sky-400'
                            }`}
                          >
                            {entry.symbol}
                          </span>
                          {entry.abolished && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60">
                              Abolished
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {entry.railroad || meta.shortTitle}
                        </div>
                        {entry.subSeries && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {entry.subSeries}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 align-top">
                        <div className="flex flex-wrap items-center gap-1.5 text-slate-900 dark:text-slate-100 font-medium">
                          <span>{entry.origin || '—'}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{entry.destination || '—'}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        {entry.frequency ? (
                          <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {entry.frequency}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>

                      <td className="py-3 px-3 align-top text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
                        {entry.notes && <div>{entry.notes}</div>}
                        {entry.formerSymbol && (
                          <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {entry.formerSymbol}
                          </div>
                        )}
                        {!entry.notes && !entry.formerSymbol && (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>

                      <td
                        className="py-3 px-4 align-top text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          {onUseSymbolInRadio && (
                            <button
                              type="button"
                              onClick={() => onUseSymbolInRadio(formatCallSign(entry))}
                              title={`Use ${formatCallSign(entry)} in Radio Call-In`}
                              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-900 dark:hover:text-sky-400 hover:border-blue-300 dark:hover:border-sky-700 transition-colors"
                            >
                              <Radio className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyEntry(entry)}
                            title="Copy symbol details"
                            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                          >
                            {copiedId === entry.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-2.5">
            {pagedEntries.map((entry) => {
              const meta = SYMBOL_SERIES_MAP[entry.series];
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActiveEntry(entry)}
                  className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono font-bold text-base ${
                          entry.abolished
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-blue-900 dark:text-sky-400'
                        }`}
                      >
                        {entry.symbol}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                        {entry.railroad || meta.shortTitle}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                      {entry.frequency || 'Unspecified'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span>{entry.origin || '—'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{entry.destination || '—'}</span>
                  </div>

                  {(entry.notes || entry.formerSymbol) && (
                    <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {entry.notes}
                      {entry.formerSymbol && (
                        <span className="block mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {entry.formerSymbol}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Page <strong className="text-slate-900 dark:text-slate-100">{safePage}</strong> of{' '}
                <strong className="text-slate-900 dark:text-slate-100">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Symbol Detail Modal */}
      <AnimatePresence>
        {activeEntry && (
          <motion.div
            key="symbol-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="symbol-modal-title"
            onClick={() => setActiveEntry(null)}
          >
            <motion.div
              key="symbol-modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{SYMBOL_SERIES_MAP[activeEntry.series].title}</span>
                    {activeEntry.subSeries && <span>· {activeEntry.subSeries}</span>}
                  </div>
                  <div className="flex items-center gap-2.5 mt-1">
                    <h2
                      id="symbol-modal-title"
                      className={`text-2xl font-mono font-bold ${
                        activeEntry.abolished
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {activeEntry.symbol}
                    </h2>
                    {activeEntry.abolished && (
                      <span className="px-2 py-0.5 text-[11px] font-semibold uppercase rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        Abolished / Inactive
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEntry(null)}
                  aria-label="Close symbol details"
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {activeEntry.railroad && (
                  <div className="text-xs font-medium text-blue-900 dark:text-sky-300 bg-blue-50 dark:bg-sky-950/40 border border-blue-200 dark:border-sky-800/60 rounded-lg px-3 py-2">
                    Foreign Railroad: <strong className="font-semibold">{activeEntry.railroad}</strong>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {SYMBOL_SERIES_MAP[activeEntry.series].originLabel}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {activeEntry.origin || 'Varies / Unspecified'}
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {SYMBOL_SERIES_MAP[activeEntry.series].destinationLabel}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {activeEntry.destination || 'Varies / Unspecified'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Frequency
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1">
                      {activeEntry.frequency || 'Unspecified'}
                    </div>
                  </div>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Former Symbol
                    </div>
                    <div className="text-sm font-mono text-slate-900 dark:text-slate-100 mt-1">
                      {activeEntry.formerSymbol || 'None listed'}
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Operational Notes
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                    {activeEntry.notes || 'No additional routing or switching notes listed.'}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyEntry(activeEntry)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  {copiedId === activeEntry.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Copied Details
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Details
                    </>
                  )}
                </button>
                {onUseSymbolInRadio && (
                  <button
                    type="button"
                    onClick={() => {
                      onUseSymbolInRadio(formatCallSign(activeEntry));
                      setActiveEntry(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 dark:bg-blue-700 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-600 transition-colors"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    Use {formatCallSign(activeEntry)} in Radio Call-In
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
