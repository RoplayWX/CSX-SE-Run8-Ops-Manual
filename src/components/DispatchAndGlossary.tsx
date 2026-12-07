import React, { useMemo, useState } from 'react';
import { Check, Clock, Copy, RefreshCw, Search } from 'lucide-react';
import { OPS_GLOSSARY_TERMS, OpsGlossaryTerm } from '../data/signals';
import {
  AuthorityDirectionMode,
  CrewRole,
  generateDispatcherBulletinScript,
  LimitsMode,
} from '../utils/opsLogic';

export function DispatchAndGlossary() {
  const [bulletinNumber, setBulletinNumber] = useState('48219');
  const [trainCallsign, setTrainCallsign] = useState('L742-17');
  const [crewRole, setCrewRole] = useState<CrewRole>('engineer');
  const [crewLastName, setCrewLastName] = useState('Miller');
  const [utcTime, setUtcTime] = useState('14:30 UTC');
  const [directionMode, setDirectionMode] = useState<AuthorityDirectionMode>('both directions');
  const [limitsMode, setLimitsMode] = useState<LimitsMode>('milepost');
  const [fromValue, setFromValue] = useState('582.0');
  const [toValue, setToValue] = useState('594.5');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState<'All' | OpsGlossaryTerm['category']>('All');

  const scripts = useMemo(
    () =>
      generateDispatcherBulletinScript({
        bulletinNumber,
        trainCallsign,
        crewRole,
        crewLastName,
        utcTime,
        directionMode,
        limitsMode,
        fromValue,
        toValue,
      }),
    [bulletinNumber, trainCallsign, crewRole, crewLastName, utcTime, directionMode, limitsMode, fromValue, toValue]
  );

  const filteredTerms = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return OPS_GLOSSARY_TERMS.filter((t) => {
      if (glossaryCategory !== 'All' && t.category !== glossaryCategory) return false;
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        (t.example ?? '').toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryCategory]);

  const randomizeBulletin = () => {
    const num = Math.floor(10000 + Math.random() * 90000);
    setBulletinNumber(String(num));
  };

  const setCurrentUtc = () => {
    const now = new Date();
    const hh = String(now.getUTCHours()).padStart(2, '0');
    const mm = String(now.getUTCMinutes()).padStart(2, '0');
    setUtcTime(`${hh}:${mm} UTC`);
  };

  const copyText = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <section aria-labelledby="dispatch-ops-heading" className="space-y-8">
      {/* Page Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <h1 id="dispatch-ops-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Dispatcher Yard Departures & Ops Glossary
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          Authority scripts for local turns and yard switchers ready to depart a yard, paired with mandatory crew readbacks and core CSX SE terminology.
        </p>
      </div>

      {/* Yard Departure Bulletin & Readback Builder */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Local Turn &amp; Yard Switcher Departure Authority
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Issued by the dispatcher when crews are ready to leave a yard. The engineer or conductor must repeat all instructions back to the dispatcher before proceeding.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="disp-bulletin" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bulletin Number (5 digits)
                </label>
                <button
                  type="button"
                  onClick={randomizeBulletin}
                  className="inline-flex items-center gap-1 text-xs text-blue-800 dark:text-sky-400 hover:text-blue-950 dark:hover:text-sky-300 font-medium active:scale-95 transition-transform"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Random</span>
                </button>
              </div>
              <input
                id="disp-bulletin"
                type="text"
                maxLength={5}
                value={bulletinNumber}
                onChange={(e) => setBulletinNumber(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="disp-callsign" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Train Callsign
              </label>
              <input
                id="disp-callsign"
                type="text"
                value={trainCallsign}
                onChange={(e) => setTrainCallsign(e.target.value)}
                placeholder="L742-17"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Crew Role</span>
              <div role="group" aria-label="Crew Role" className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['engineer', 'conductor'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setCrewRole(role)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md capitalize transition-colors ${
                      crewRole === role
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="disp-lastname" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Crew Last Name
              </label>
              <input
                id="disp-lastname"
                type="text"
                value={crewLastName}
                onChange={(e) => setCrewLastName(e.target.value)}
                placeholder="Miller"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="disp-utc" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  On Duty Time (UTC)
                </label>
                <button
                  type="button"
                  onClick={setCurrentUtc}
                  className="inline-flex items-center gap-1 text-xs text-blue-800 dark:text-sky-400 hover:text-blue-950 dark:hover:text-sky-300 font-medium active:scale-95 transition-transform"
                >
                  <Clock className="w-3 h-3" />
                  <span>Now UTC</span>
                </button>
              </div>
              <input
                id="disp-utc"
                type="text"
                value={utcTime}
                onChange={(e) => setUtcTime(e.target.value)}
                placeholder="14:30 UTC"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Movement Direction</span>
              <div role="group" aria-label="Movement Direction" className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['both directions', 'one direction'] as const).map((dm) => (
                  <button
                    key={dm}
                    type="button"
                    onClick={() => setDirectionMode(dm)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      directionMode === dm
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {dm === 'both directions' ? 'Both Dirs' : 'One Dir'}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Authority Limits Format</span>
              <div role="group" aria-label="Limits Format" className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setLimitsMode('milepost');
                    if (fromValue === 'North Rice Yard') setFromValue('582.0');
                    if (toValue === 'South Nahunta') setToValue('594.5');
                  }}
                  className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors ${
                    limitsMode === 'milepost'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Milepost to Milepost
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLimitsMode('location');
                    if (fromValue === '582.0') setFromValue('North Rice Yard');
                    if (toValue === '594.5') setToValue('South Nahunta');
                  }}
                  className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors ${
                    limitsMode === 'location'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Location to Location
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="disp-from" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {limitsMode === 'milepost' ? 'From Milepost' : 'From Location'}
              </label>
              <input
                id="disp-from"
                type="text"
                value={fromValue}
                onChange={(e) => setFromValue(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="disp-to" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {limitsMode === 'milepost' ? 'To Milepost' : 'To Location'}
              </label>
              <input
                id="disp-to"
                type="text"
                value={toValue}
                onChange={(e) => setToValue(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          {/* Live Script & Readback Outputs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-900 dark:bg-slate-950 dark:border dark:border-slate-800 text-slate-50 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">Dispatcher Transmission</span>
                <button
                  type="button"
                  onClick={() => copyText('disp', scripts.fullDispatcher)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-md transition-all active:scale-95"
                >
                  {copiedKey === 'disp' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'disp' ? 'Copied' : 'Copy Script'}</span>
                </button>
              </div>
              <div className="space-y-2 font-mono text-sm leading-relaxed text-amber-200" data-testid="dispatcher-script">
                <p>&ldquo;{scripts.line1}&rdquo;</p>
                <p>&ldquo;{scripts.line2}&rdquo;</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Mandatory Crew Readback (Engineer / Conductor)</span>
                <button
                  type="button"
                  onClick={() => copyText('readback', scripts.crewReadback)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-md transition-all active:scale-95"
                >
                  {copiedKey === 'readback' ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'readback' ? 'Copied' : 'Copy Readback'}</span>
                </button>
              </div>
              <p className="font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100" data-testid="crew-readback">
                &ldquo;{scripts.crewReadback}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                Repeat all instructions word-for-word back to the dispatcher before proceeding onto the main track.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ops Glossary */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">CSX SE Operations Glossary</h2>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-56">
              <label htmlFor="glossary-search" className="sr-only">
                Search operations glossary
              </label>
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="glossary-search"
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Filter glossary terms..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500"
              />
            </div>

            <div role="group" aria-label="Glossary Category" className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-full sm:w-auto">
              {(['All', 'Radio & Dispatch', 'Track Layout', 'Signals & Markers', 'Form EC-1'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGlossaryCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    glossaryCategory === cat
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTerms.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">No matching glossary terms</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Try clearing your search or switching back to All categories.</p>
            <button
              type="button"
              onClick={() => {
                setGlossaryQuery('');
                setGlossaryCategory('All');
              }}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 dark:bg-sky-600 rounded-lg hover:bg-blue-800 dark:hover:bg-sky-500 transition-colors"
            >
              Reset Glossary Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTerms.map((item) => (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.category}</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.term}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.summary}</p>
                {item.example && (
                  <div className="font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200 space-y-0.5">
                    <span className="block font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400">Example</span>
                    <p>{item.example}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
