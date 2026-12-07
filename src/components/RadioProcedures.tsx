import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Check, Copy, RotateCcw } from 'lucide-react';
import { SIGNAL_RULES } from '../data/signals';
import {
  formatSignalCallIn,
  getTrackSideForDirection,
  HeadingDirection,
  TrackMode,
} from '../utils/opsLogic';

interface RadioProceduresProps {
  initialSignalName?: string;
  initialTrainSymbol?: string;
}

export function RadioProcedures({ initialSignalName, initialTrainSymbol }: RadioProceduresProps) {
  const [trainSymbol, setTrainSymbol] = useState(initialTrainSymbol || 'CSXT I032-17');
  const [signalName, setSignalName] = useState(initialSignalName || 'Clear');
  const [location, setLocation] = useState('North Nahunta');
  const [direction, setDirection] = useState<HeadingDirection>('Northbound');
  const [trackMode, setTrackMode] = useState<TrackMode>('main-1');
  const [leadLocomotive, setLeadLocomotive] = useState('CSXT 7229');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const uniqueAspectNames = useMemo(() => {
    const names = new Set<string>();
    SIGNAL_RULES.filter((r) => r.category === 'aspect').forEach((r) => {
      const formatted = r.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      names.add(formatted);
    });
    return Array.from(names);
  }, []);

  const generatedCallIn = useMemo(
    () =>
      formatSignalCallIn({
        trainSymbol,
        signalName,
        location,
        direction,
        trackMode,
        leadLocomotive,
      }),
    [trainSymbol, signalName, location, direction, trackMode, leadLocomotive]
  );

  const trackSides = useMemo(() => getTrackSideForDirection(direction), [direction]);

  const copyText = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const resetExample = () => {
    setTrainSymbol('CSXT I032-17');
    setSignalName('Clear');
    setLocation('North Nahunta');
    setDirection('Northbound');
    setTrackMode('main-1');
    setLeadLocomotive('CSXT 7229');
  };

  return (
    <section aria-labelledby="radio-procedures-heading" className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <h1 id="radio-procedures-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Radio Call-Ins & Track Orientation
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          Standard road-channel call-in procedures for contacting CSX SE dispatchers and calling signal aspects on single and double-track territories.
        </p>
      </div>

      {/* Section 1: Getting Ahold of the Dispatcher */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">01. Contacting the Dispatcher</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              If you want to get ahold of the dispatcher(s), call dispatch, and wait for a dispatcher to move into the road channel.
            </p>
          </div>
          <div className="bg-slate-900 dark:bg-slate-950 dark:border dark:border-slate-800 text-slate-100 font-mono text-xs sm:text-sm px-4 py-3 rounded-lg shrink-0 flex items-center justify-between gap-3">
            <span>&ldquo;Dispatch, {trainSymbol || 'CSXT I032-17'}, over.&rdquo;</span>
            <button
              type="button"
              onClick={() => copyText('hail', `Dispatch, ${trainSymbol || 'CSXT I032-17'}, over.`)}
              aria-label="Copy dispatcher hail"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-sans font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-md transition-colors active:scale-95 shrink-0"
            >
              {copiedKey === 'hail' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'hail' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100 block">Step 1 · Initial Hail</span>
            <span>Call dispatch briefly with your train symbol and wait for acknowledgment.</span>
          </div>
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100 block">Step 2 · Channel Switch</span>
            <span>Wait for the dispatcher to move into your active road channel before sending instructions.</span>
          </div>
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100 block">Step 3 · Transmit Clearly</span>
            <span>State your location, track, direction, and request, ending with &ldquo;over.&rdquo;</span>
          </div>
        </div>
      </div>

      {/* Section 2: Interactive Signal Call-In Builder + Double Track Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Call-In Builder (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">02. Signal Aspect Call-In Builder</h2>
            <button
              type="button"
              onClick={resetExample}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Load Example</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="callin-symbol" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Train Symbol
              </label>
              <input
                id="callin-symbol"
                type="text"
                value={trainSymbol}
                onChange={(e) => setTrainSymbol(e.target.value)}
                placeholder="CSXT I032-17"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="callin-signal" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Signal Aspect Name
              </label>
              <input
                id="callin-signal"
                list="csx-signal-names"
                type="text"
                value={signalName}
                onChange={(e) => setSignalName(e.target.value)}
                placeholder="Clear"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
              <datalist id="csx-signal-names">
                {uniqueAspectNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="callin-location" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Location / Control Point
              </label>
              <input
                id="callin-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="North Nahunta"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="callin-loco" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lead Locomotive
              </label>
              <input
                id="callin-loco"
                type="text"
                value={leadLocomotive}
                onChange={(e) => setLeadLocomotive(e.target.value)}
                placeholder="CSXT 7229"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700 dark:focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Direction</span>
              <div role="group" aria-label="Train Direction" className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['Northbound', 'Southbound'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setDirection(dir)}
                    className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      direction === dir
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {dir === 'Northbound' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
                    <span>{dir}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Track Portion</span>
              <div role="group" aria-label="Track Portion" className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(
                  [
                    { id: 'main-1', label: 'MT 1' },
                    { id: 'main-2', label: 'MT 2' },
                    { id: 'single-main', label: 'Single Main' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTrackMode(t.id)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      trackMode === t.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Output Radio Transmission */}
          <div className="bg-slate-900 dark:bg-slate-950 dark:border dark:border-slate-800 text-slate-50 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">Ready Radio Call-In</span>
              <button
                type="button"
                onClick={() => copyText('callin', generatedCallIn)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-md transition-colors"
              >
                {copiedKey === 'callin' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'callin' ? 'Copied' : 'Copy Call-In'}</span>
              </button>
            </div>
            <p className="font-mono text-sm sm:text-base leading-relaxed text-amber-200" data-testid="generated-callin">
              {generatedCallIn}
            </p>
          </div>

          {/* 5 Variable Components Breakdown (Live values) */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
            <p className="font-semibold text-slate-800 dark:text-slate-200">5 spoken elements in exact order:</p>
            <p className="leading-relaxed">
              1. Symbol (<span className="font-mono text-slate-900 dark:text-slate-200">{trainSymbol || 'CSXT I032-17'}</span>) ·
              2. Signal (<span className="font-mono text-slate-900 dark:text-slate-200">{signalName || 'Clear'}</span>) ·
              3. Location (<span className="font-mono text-slate-900 dark:text-slate-200">{location || 'North Nahunta'}</span>) ·
              4. Direction &amp; Track (<span className="font-mono text-slate-900 dark:text-slate-200">
                {direction} {trackMode === 'single-main' ? 'on the Main' : trackMode === 'main-1' ? 'on Main Track 1' : 'on Main Track 2'}
              </span>) ·
              5. Lead Loco (<span className="font-mono text-slate-900 dark:text-slate-200">{leadLocomotive || 'CSXT 7229'}</span>)
            </p>
          </div>
        </div>

        {/* Right: Double Track Cab Perspective Diagram (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">03. Cab Perspective Track Rules</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {trackMode === 'single-main'
                ? 'On single track portions, omit track numbers and call "on the Main".'
                : `Facing ${direction} from the locomotive cab:`}
            </p>
          </div>

          {/* Interactive SVG Track Orientation Diagram */}
          <div
            className="bg-slate-900 dark:bg-slate-950 dark:border dark:border-slate-800 rounded-xl p-5 text-white space-y-4"
            data-testid="track-orientation-diagram"
          >
            <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <span>{direction === 'Northbound' ? 'HEADING NORTH' : 'HEADING SOUTH'}</span>
                <motion.span
                  animate={{ rotate: direction === 'Northbound' ? 0 : 180 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="inline-block text-amber-300"
                >
                  ▲
                </motion.span>
              </span>
              <span>{trackMode === 'single-main' ? 'SINGLE TRACK' : 'DOUBLE TRACK'}</span>
            </div>

            {trackMode === 'single-main' ? (
              <motion.div
                key="single-main-diagram"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="py-6 flex flex-col items-center gap-3"
              >
                <div className="w-24 h-36 border-x-4 border-amber-400 relative flex items-center justify-center bg-amber-500/10 rounded">
                  <div className="text-center space-y-1">
                    <span className="block font-mono text-xs text-amber-300 font-semibold">MAIN</span>
                    <span className="block text-[11px] text-slate-300">Single Track</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 text-center">
                  Call: &ldquo;{direction} on the Main&rdquo;
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 gap-4 py-3">
                {[
                  { side: 'LEFT SIDE OF CAB', trackName: trackSides.leftTrack, testId: 'left-track-label' },
                  { side: 'RIGHT SIDE OF CAB', trackName: trackSides.rightTrack, testId: 'right-track-label' },
                ].map((slot) => {
                  const isActiveTrack =
                    (trackMode === 'main-1' && slot.trackName === 'Main Track 1') ||
                    (trackMode === 'main-2' && slot.trackName === 'Main Track 2');
                  return (
                    <motion.div
                      key={slot.trackName}
                      layout
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className={`border-2 rounded-lg p-4 text-center space-y-2 transition-colors ${
                        isActiveTrack
                          ? 'border-amber-400 bg-amber-500/10'
                          : 'border-slate-700 bg-slate-800/50'
                      }`}
                    >
                      <span className="block text-[11px] font-medium text-slate-400">{slot.side}</span>
                      <div className="h-20 w-10 mx-auto border-x-4 border-slate-400 flex items-center justify-center">
                        <span className="font-mono text-xs font-bold text-white">
                          {slot.trackName === 'Main Track 1' ? 'MT1' : 'MT2'}
                        </span>
                      </div>
                      <span className="block font-mono text-xs font-semibold text-amber-300" data-testid={slot.testId}>
                        {slot.trackName}
                      </span>
                      <span className="block text-[10px] font-mono text-slate-400 h-3.5">
                        {isActiveTrack ? 'ACTIVE TRACK' : ''}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Written Rules Summary */}
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 pt-1">
            <li className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100">Singular Track:</strong> Simply state that you are going Northbound or Southbound <span className="font-mono text-slate-900 dark:text-slate-100">on the Main</span>.
            </li>
            <li className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100">Double Track (Heading North):</strong> Main Track 1 is on your <strong className="text-slate-900 dark:text-slate-100">left</strong>, and Main Track 2 is on your <strong className="text-slate-900 dark:text-slate-100">right</strong>.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Double Track (Heading South):</strong> Main Track 1 is on your <strong className="text-slate-900 dark:text-slate-100">right</strong>, and Main Track 2 is on your <strong className="text-slate-900 dark:text-slate-100">left</strong>.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
