import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, FileText, Printer, Trash2 } from 'lucide-react';
import {
  createEmptyEc1Form,
  createSampleEc1Form,
  Ec1FormData,
  formatEc1TextSummary,
} from '../utils/opsLogic';

const STORAGE_KEY = 'csx_se_ec1_draft_v1';

function LineInput({
  value,
  onChange,
  widthClass = 'w-24',
  ariaLabel,
  placeholder = '',
}: {
  value: string;
  onChange: (val: string) => void;
  widthClass?: string;
  ariaLabel: string;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={`${widthClass} px-1.5 py-0.5 text-xs font-mono uppercase bg-slate-50 dark:bg-slate-800 border-b border-slate-400 dark:border-slate-600 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-800 dark:focus:border-sky-400 focus:bg-blue-50/40 dark:focus:bg-slate-800 print:bg-white print:text-black print:border-slate-700`}
    />
  );
}

export function Ec1Form() {
  const [form, setForm] = useState<Ec1FormData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as Ec1FormData;
      }
    } catch {
      // ignore invalid storage
    }
    return createEmptyEc1Form();
  });
  const [copied, setCopied] = useState(false);
  const [actionFlash, setActionFlash] = useState<'sample' | 'cleared' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage quota errors
    }
  }, [form]);

  const handleLoadSample = () => {
    setForm(createSampleEc1Form());
    setActionFlash('sample');
    setTimeout(() => setActionFlash(null), 1600);
  };

  const handleClear = () => {
    setForm(createEmptyEc1Form());
    setActionFlash('cleared');
    setTimeout(() => setActionFlash(null), 1600);
  };

  const handleCopySummary = () => {
    const text = formatEc1TextSummary(form);
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section aria-labelledby="ec1-heading" className="space-y-6">
      {/* Header & Controls */}
      <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 id="ec1-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Interactive CSX Form EC-1
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Digital CSX Form EC-1 (<span className="font-mono text-slate-800 dark:text-slate-200">V 09.26.2010</span>) matching the official Run8 CSX SE authority sheet. Drafts auto-save locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            {actionFlash === 'sample' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-blue-800 dark:text-sky-400" />
            )}
            <span>{actionFlash === 'sample' ? 'Sample Loaded' : 'Load Sample EC-1'}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            {actionFlash === 'cleared' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Trash2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            )}
            <span>{actionFlash === 'cleared' ? 'Cleared' : 'Clear Form'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-900 dark:bg-sky-600 rounded-lg hover:bg-blue-800 dark:hover:bg-sky-500 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Text' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <a
            href="/assets/aistudio/Run8_EC1_Form_ff113efe.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <span>Blank PDF</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          </a>
        </div>
      </div>

      {/* Paper Form Sheet */}
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-8 shadow-sm font-mono text-xs text-slate-900 dark:text-slate-100 space-y-5 overflow-x-auto print:bg-white print:text-black print:border-slate-400 print:shadow-none">
        {/* Form Header */}
        <div className="lg:min-w-[760px] space-y-2 border-b-2 border-slate-800 dark:border-slate-700 print:border-slate-800 pb-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">EC-1 NUMBER</span>
              <LineInput
                ariaLabel="EC-1 Number"
                widthClass="w-32"
                value={form.ec1Number}
                onChange={(v) => setForm({ ...form, ec1Number: v })}
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">DATE</span>
              <LineInput
                ariaLabel="Date"
                widthClass="w-28"
                placeholder="MM/DD/YY"
                value={form.date}
                onChange={(v) => setForm({ ...form, date: v })}
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">LOCATION</span>
              <LineInput
                ariaLabel="Location"
                widthClass="w-44"
                value={form.location}
                onChange={(v) => setForm({ ...form, location: v })}
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">C&amp;E TRAIN ID</span>
              <LineInput
                ariaLabel="C and E Train ID"
                widthClass="w-32"
                value={form.ceTrainId}
                onChange={(v) => setForm({ ...form, ceTrainId: v })}
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">ENG</span>
              <LineInput
                ariaLabel="Engine"
                widthClass="w-28"
                value={form.eng}
                onChange={(v) => setForm({ ...form, eng: v })}
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="font-semibold">EMPLOYEE</span>
              <LineInput
                ariaLabel="Employee"
                widthClass="w-44"
                value={form.employee}
                onChange={(v) => setForm({ ...form, employee: v })}
              />
            </label>
          </div>
        </div>

        {/* Lines 1A - 1D */}
        <div className="lg:min-w-[760px] space-y-2.5 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          {(['1A', '1B', '1C', '1D'] as const).map((key) => {
            const row = form.line1[key];
            const updateRow = (patch: Partial<typeof row>) =>
              setForm({
                ...form,
                line1: { ...form.line1, [key]: { ...row, ...patch } },
              });
            return (
              <div
                key={key}
                className={`space-y-1 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
                  row.active
                    ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                    : 'border border-transparent'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={row.active}
                      onChange={(e) => updateRow({ active: e.target.checked })}
                      aria-label={`Activate line ${key}`}
                    />
                    <span>{key}</span>
                  </label>
                  <span>OPR ON</span>
                  <LineInput ariaLabel={`${key} Track`} widthClass="w-24" value={row.trk} onChange={(v) => updateRow({ trk: v })} />
                  <span>TRK</span>
                  <LineInput ariaLabel={`${key} Direction`} widthClass="w-20" value={row.dir} onChange={(v) => updateRow({ dir: v })} />
                  <span>DIR FRM/BTW</span>
                  <LineInput
                    ariaLabel={`${key} From or Between`}
                    widthClass="w-36"
                    value={row.fromTrack}
                    onChange={(v) => updateRow({ fromTrack: v })}
                  />
                  <span>TRK</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-4 sm:pl-12">
                  <span>TO/AND</span>
                  <LineInput
                    ariaLabel={`${key} To or And`}
                    widthClass="w-36 sm:w-48"
                    value={row.toTrack}
                    onChange={(v) => updateRow({ toTrack: v })}
                  />
                  <span>TRK</span>
                  <span className="sm:ml-4">{key} CAN</span>
                  <LineInput ariaLabel={`${key} Cancelled Hours`} widthClass="w-16" value={row.canHrs} onChange={(v) => updateRow({ canHrs: v })} />
                  <span>HRS DISPR</span>
                  <LineInput ariaLabel={`${key} Cancelled Dispatcher`} widthClass="w-24" value={row.canDispr} onChange={(v) => updateRow({ canDispr: v })} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Lines 2A - 2B */}
        <div className="lg:min-w-[760px] space-y-2 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          {(['2A', '2B'] as const).map((key) => {
            const row = form.line2[key];
            const updateRow = (patch: Partial<typeof row>) =>
              setForm({
                ...form,
                line2: { ...form.line2, [key]: { ...row, ...patch } },
              });
            return (
              <div
                key={key}
                className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
                  row.active
                    ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                    : 'border border-transparent'
                }`}
              >
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={row.active}
                    onChange={(e) => updateRow({ active: e.target.checked })}
                    aria-label={`Activate line ${key}`}
                  />
                  <span>{key}</span>
                </label>
                <span>CROSS OVER AT</span>
                <LineInput ariaLabel={`${key} Cross over at`} widthClass="w-44" value={row.at} onChange={(v) => updateRow({ at: v })} />
                <span>FROM</span>
                <LineInput ariaLabel={`${key} From track`} widthClass="w-20" value={row.fromTrk} onChange={(v) => updateRow({ fromTrk: v })} />
                <span>TRK TO</span>
                <LineInput ariaLabel={`${key} To track`} widthClass="w-20" value={row.toTrk} onChange={(v) => updateRow({ toTrk: v })} />
                <span>TRK</span>
              </div>
            );
          })}
        </div>

        {/* Line 3 & Line 4 */}
        <div className="lg:min-w-[760px] space-y-3 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          <div
            className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
              form.line3.active
                ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                : 'border border-transparent'
            }`}
          >
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.line3.active}
                onChange={(e) => setForm({ ...form, line3: { ...form.line3, active: e.target.checked } })}
                aria-label="Activate line 3"
              />
              <span>3</span>
            </label>
            <LineInput ariaLabel="Line 3 Tracks" widthClass="w-20" value={form.line3.trks} onChange={(v) => setForm({ ...form, line3: { ...form.line3, trks: v } })} />
            <span>TRK(S) O.O.S. BTW MP</span>
            <LineInput ariaLabel="Line 3 MP From" widthClass="w-20" value={form.line3.mpFrom} onChange={(v) => setForm({ ...form, line3: { ...form.line3, mpFrom: v } })} />
            <span>AND MP</span>
            <LineInput ariaLabel="Line 3 MP To" widthClass="w-20" value={form.line3.mpTo} onChange={(v) => setForm({ ...form, line3: { ...form.line3, mpTo: v } })} />
            <span>IN CHARGE OF EMPLOYEE</span>
            <LineInput ariaLabel="Line 3 Employee in charge" widthClass="w-36" value={form.line3.inChargeOf} onChange={(v) => setForm({ ...form, line3: { ...form.line3, inChargeOf: v } })} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">4</span>
            <span>UNTIL</span>
            <LineInput ariaLabel="Line 4 Until Hours" widthClass="w-16" value={form.line4.untilHrs} onChange={(v) => setForm({ ...form, line4: { ...form.line4, untilHrs: v } })} />
            <span>HRS</span>
            <LineInput ariaLabel="Line 4 Until Date" widthClass="w-24" placeholder="MM/DD/YY" value={form.line4.untilDate} onChange={(v) => setForm({ ...form, line4: { ...form.line4, untilDate: v } })} />
            <span>EXT UNTIL</span>
            <LineInput ariaLabel="Line 4 Ext 1 Hours" widthClass="w-16" value={form.line4.ext1Hrs} onChange={(v) => setForm({ ...form, line4: { ...form.line4, ext1Hrs: v } })} />
            <span>HRS</span>
            <LineInput ariaLabel="Line 4 Ext 1 Date" widthClass="w-24" placeholder="MM/DD/YY" value={form.line4.ext1Date} onChange={(v) => setForm({ ...form, line4: { ...form.line4, ext1Date: v } })} />
            <span>EXT UNTIL</span>
            <LineInput ariaLabel="Line 4 Ext 2 Hours" widthClass="w-16" value={form.line4.ext2Hrs} onChange={(v) => setForm({ ...form, line4: { ...form.line4, ext2Hrs: v } })} />
            <span>HRS</span>
            <LineInput ariaLabel="Line 4 Ext 2 Date" widthClass="w-24" placeholder="MM/DD/YY" value={form.line4.ext2Date} onChange={(v) => setForm({ ...form, line4: { ...form.line4, ext2Date: v } })} />
          </div>
        </div>

        {/* Lines 5A - 5E */}
        <div className="lg:min-w-[760px] space-y-2 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          <div className="font-semibold">DO NOT EXCEED THE FOLLOWING SPEED</div>
          {(['5A', '5B', '5C', '5D', '5E'] as const).map((key) => {
            const row = form.line5[key];
            const updateRow = (patch: Partial<typeof row>) =>
              setForm({
                ...form,
                line5: { ...form.line5, [key]: { ...row, ...patch } },
              });
            return (
              <div
                key={key}
                className={`flex flex-wrap items-center gap-1.5 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
                  row.active
                    ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                    : 'border border-transparent'
                }`}
              >
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={row.active}
                    onChange={(e) => updateRow({ active: e.target.checked })}
                    aria-label={`Activate line ${key}`}
                  />
                  <span>{key} -</span>
                </label>
                <LineInput ariaLabel={`${key} Passenger MPH`} widthClass="w-12" value={row.psgrMph} onChange={(v) => updateRow({ psgrMph: v })} />
                <span>/</span>
                <LineInput ariaLabel={`${key} Freight MPH`} widthClass="w-12" value={row.frtMph} onChange={(v) => updateRow({ frtMph: v })} />
                <span>MPH ON</span>
                <LineInput ariaLabel={`${key} Track`} widthClass="w-16" value={row.trk} onChange={(v) => updateRow({ trk: v })} />
                <span>TRK BTW MP</span>
                <LineInput ariaLabel={`${key} MP From`} widthClass="w-16" value={row.mpFrom} onChange={(v) => updateRow({ mpFrom: v })} />
                <span>AND MP</span>
                <LineInput ariaLabel={`${key} MP To`} widthClass="w-16" value={row.mpTo} onChange={(v) => updateRow({ mpTo: v })} />
                <span>SIGNS</span>
                <LineInput ariaLabel={`${key} Signs`} widthClass="w-12" value={row.signs} onChange={(v) => updateRow({ signs: v })} />
                <span>{key} CAN</span>
                <LineInput ariaLabel={`${key} Cancelled Hours`} widthClass="w-14" value={row.canHrs} onChange={(v) => updateRow({ canHrs: v })} />
                <span>HRS DISPR</span>
                <LineInput ariaLabel={`${key} Cancelled Dispatcher`} widthClass="w-16" value={row.canDispr} onChange={(v) => updateRow({ canDispr: v })} />
              </div>
            );
          })}
        </div>

        {/* Lines 6A - 6B */}
        <div className="lg:min-w-[760px] space-y-2 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-semibold">6A</span>
                <input
                  type="checkbox"
                  checked={form.line6.code6A}
                  onChange={(e) => setForm({ ...form, line6: { ...form.line6, code6A: e.target.checked } })}
                />
                <span>ACTIVATION FAILURE <span className="text-[11px] text-slate-600 dark:text-slate-400 print:text-slate-600">(Stop and Protect crossing)</span></span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-semibold">6B</span>
                <input
                  type="checkbox"
                  checked={form.line6.code6B}
                  onChange={(e) => setForm({ ...form, line6: { ...form.line6, code6B: e.target.checked } })}
                />
                <span>FALSE/PARTIAL ACTIVATION <span className="text-[11px] text-slate-600 dark:text-slate-400 print:text-slate-600">(Do not exceed 15mph until crossing occupied)</span></span>
              </label>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span>6A CAN</span>
                <LineInput ariaLabel="6A Cancel Hours" widthClass="w-14" value={form.line6.can6AHrs} onChange={(v) => setForm({ ...form, line6: { ...form.line6, can6AHrs: v } })} />
                <span>HRS DISPR</span>
                <LineInput ariaLabel="6A Cancel Dispatcher" widthClass="w-16" value={form.line6.can6ADispr} onChange={(v) => setForm({ ...form, line6: { ...form.line6, can6ADispr: v } })} />
              </div>
              <div className="flex items-center gap-1.5">
                <span>6B CAN</span>
                <LineInput ariaLabel="6B Cancel Hours" widthClass="w-14" value={form.line6.can6BHrs} onChange={(v) => setForm({ ...form, line6: { ...form.line6, can6BHrs: v } })} />
                <span>HRS DISPR</span>
                <LineInput ariaLabel="6B Cancel Dispatcher" widthClass="w-16" value={form.line6.can6BDispr} onChange={(v) => setForm({ ...form, line6: { ...form.line6, can6BDispr: v } })} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span>ACCOUNT AUTOMATIC GRADE CROSSING WARNING DEVICE MALFUNCTION AT</span>
            <LineInput ariaLabel="Road Crossing" widthClass="w-40" value={form.line6.roadCrossing} onChange={(v) => setForm({ ...form, line6: { ...form.line6, roadCrossing: v } })} />
            <span>ROAD CROSSING AT MP</span>
            <LineInput ariaLabel="Crossing MP" widthClass="w-16" value={form.line6.mp} onChange={(v) => setForm({ ...form, line6: { ...form.line6, mp: v } })} />
            <span>ON</span>
            <LineInput ariaLabel="Crossing Tracks" widthClass="w-16" value={form.line6.trks} onChange={(v) => setForm({ ...form, line6: { ...form.line6, trks: v } })} />
            <span>TRK(S) FLAGGER</span>
            <LineInput ariaLabel="Flagger" widthClass="w-24" value={form.line6.flagger} onChange={(v) => setForm({ ...form, line6: { ...form.line6, flagger: v } })} />
          </div>
        </div>

        {/* Lines 7, 8, 9A/9B, 10, 11 */}
        <div className="lg:min-w-[760px] space-y-3 border-b-2 border-slate-800 dark:border-slate-700 print:border-slate-800 pb-4">
          <div
            className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
              form.line7.active
                ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                : 'border border-transparent'
            }`}
          >
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.line7.active}
                onChange={(e) => setForm({ ...form, line7: { ...form.line7, active: e.target.checked } })}
                aria-label="Activate line 7"
              />
              <span>7</span>
            </label>
            <span>DO NOT PASS</span>
            <LineInput ariaLabel="Line 7 Do Not Pass" widthClass="w-44" value={form.line7.doNotPass} onChange={(v) => setForm({ ...form, line7: { ...form.line7, doNotPass: v } })} />
            <span>WITHOUT PERMISSION OF DISPATCHER 7 CAN</span>
            <LineInput ariaLabel="Line 7 Cancel Hours" widthClass="w-14" value={form.line7.canHrs} onChange={(v) => setForm({ ...form, line7: { ...form.line7, canHrs: v } })} />
            <span>HRS DISPR</span>
            <LineInput ariaLabel="Line 7 Cancel Dispatcher" widthClass="w-16" value={form.line7.canDispr} onChange={(v) => setForm({ ...form, line7: { ...form.line7, canDispr: v } })} />
          </div>

          <div
            className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 -mx-2 transition-colors print:bg-transparent print:border-transparent ${
              form.line8.active
                ? 'bg-blue-50/70 dark:bg-sky-950/35 border border-blue-200/80 dark:border-sky-800/60'
                : 'border border-transparent'
            }`}
          >
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.line8.active}
                onChange={(e) => setForm({ ...form, line8: { ...form.line8, active: e.target.checked } })}
                aria-label="Activate line 8"
              />
              <span>8</span>
            </label>
            <span>DD LOCATED AT MP</span>
            <LineInput ariaLabel="Line 8 DD Milepost" widthClass="w-20" value={form.line8.mp} onChange={(v) => setForm({ ...form, line8: { ...form.line8, mp: v } })} />
            <span>ON</span>
            <LineInput ariaLabel="Line 8 Tracks" widthClass="w-20" value={form.line8.trks} onChange={(v) => setForm({ ...form, line8: { ...form.line8, trks: v } })} />
            <span>TRK(S) IS TEMPORARILY REMOVED FROM SERVICE</span>
            <span className="ml-2">8 CAN</span>
            <LineInput ariaLabel="Line 8 Cancel Hours" widthClass="w-14" value={form.line8.canHrs} onChange={(v) => setForm({ ...form, line8: { ...form.line8, canHrs: v } })} />
            <span>HRS DISPR</span>
            <LineInput ariaLabel="Line 8 Cancel Dispatcher" widthClass="w-16" value={form.line8.canDispr} onChange={(v) => setForm({ ...form, line8: { ...form.line8, canDispr: v } })} />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <span className="font-semibold">9A</span>
                  <input
                    type="checkbox"
                    checked={form.line9.heatWarning}
                    onChange={(e) => setForm({ ...form, line9: { ...form.line9, heatWarning: e.target.checked } })}
                  />
                  <span>HEAT WARNING</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <span className="font-semibold">9B</span>
                  <input
                    type="checkbox"
                    checked={form.line9.flashFloodWarning}
                    onChange={(e) => setForm({ ...form, line9: { ...form.line9, flashFloodWarning: e.target.checked } })}
                  />
                  <span>FLASH FLOOD WARNING</span>
                </label>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span>9A CAN</span>
                  <LineInput ariaLabel="9A Cancel Hours" widthClass="w-14" value={form.line9.can9AHrs} onChange={(v) => setForm({ ...form, line9: { ...form.line9, can9AHrs: v } })} />
                  <span>HRS DISPR</span>
                  <LineInput ariaLabel="9A Cancel Dispatcher" widthClass="w-16" value={form.line9.can9ADispr} onChange={(v) => setForm({ ...form, line9: { ...form.line9, can9ADispr: v } })} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span>9B CAN</span>
                  <LineInput ariaLabel="9B Cancel Hours" widthClass="w-14" value={form.line9.can9BHrs} onChange={(v) => setForm({ ...form, line9: { ...form.line9, can9BHrs: v } })} />
                  <span>HRS DISPR</span>
                  <LineInput ariaLabel="9B Cancel Dispatcher" widthClass="w-16" value={form.line9.can9BDispr} onChange={(v) => setForm({ ...form, line9: { ...form.line9, can9BDispr: v } })} />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <span>IN EFFECT ON</span>
              <LineInput ariaLabel="Line 9 Effect Tracks" widthClass="w-24" value={form.line9.effectTrksOn} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectTrksOn: v } })} />
              <span>TRK (S) ON</span>
              <LineInput ariaLabel="Line 9 Effect Subdivision" widthClass="w-40" value={form.line9.effectSdOn} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectSdOn: v } })} />
              <span>SD</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <span>IN EFFECT ON</span>
              <LineInput ariaLabel="Line 9 Effect Tracks Between" widthClass="w-24" value={form.line9.effectTrksBtw} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectTrksBtw: v } })} />
              <span>TRK (S) BTW MP</span>
              <LineInput ariaLabel="Line 9 Effect MP From" widthClass="w-16" value={form.line9.effectMpFrom} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectMpFrom: v } })} />
              <span>AND MP</span>
              <LineInput ariaLabel="Line 9 Effect MP To" widthClass="w-16" value={form.line9.effectMpTo} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectMpTo: v } })} />
              <span>ON</span>
              <LineInput ariaLabel="Line 9 Effect Subdivision Between" widthClass="w-24" value={form.line9.effectSdBtw} onChange={(v) => setForm({ ...form, line9: { ...form.line9, effectSdBtw: v } })} />
              <span>SD</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">10</span>
            <span>DISPR MESSAGE(S)</span>
            <LineInput ariaLabel="Line 10 Dispatcher Messages Annulled" widthClass="w-full sm:w-72" value={form.line10.disprMessages} onChange={(v) => setForm({ ...form, line10: { disprMessages: v } })} />
            <span>IS/ARE ANNULLED</span>
          </div>

          <div className="flex flex-wrap items-start gap-2">
            <span className="font-semibold pt-1">11</span>
            <span className="pt-1">OTHER INSTRUCTIONS / INFORMATION</span>
            <textarea
              rows={2}
              aria-label="Line 11 Other Instructions or Information"
              value={form.line11.otherInstructions}
              onChange={(e) => setForm({ ...form, line11: { otherInstructions: e.target.value } })}
              className="w-full sm:flex-1 sm:min-w-[260px] px-2 py-1 text-xs font-mono uppercase bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 rounded focus:outline-none focus:border-blue-800 dark:focus:border-sky-400 focus:bg-blue-50/40 dark:focus:bg-slate-800 print:bg-white print:text-black print:border-slate-700"
            />
          </div>
        </div>

        {/* REPORT BY LOCATION - EC - LINE 1 */}
        <div className="lg:min-w-[760px] space-y-2 border-b border-slate-300 dark:border-slate-700 print:border-slate-300 pb-4">
          <div className="font-bold">REPORT BY LOCATION - EC - LINE 1</div>
          {form.reports.map((rep, idx) => {
            const updateRep = (patch: Partial<typeof rep>) => {
              const next = [...form.reports];
              next[idx] = { ...rep, ...patch };
              setForm({ ...form, reports: next });
            };
            return (
              <div key={idx} className="space-y-1 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span>EC-1 NO.</span>
                  <LineInput ariaLabel={`Report ${idx + 1} EC-1 Number`} widthClass="w-20" value={rep.ec1No} onChange={(v) => updateRep({ ec1No: v })} />
                  <span>TRAIN ID</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Train ID`} widthClass="w-24" value={rep.trainId} onChange={(v) => updateRep({ trainId: v })} />
                  <span>ENG.</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Engine`} widthClass="w-20" value={rep.eng} onChange={(v) => updateRep({ eng: v })} />
                  <span>EMPLOYEE</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Employee`} widthClass="w-24" value={rep.employee} onChange={(v) => updateRep({ employee: v })} />
                  <span>REPORTING</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Reporting`} widthClass="w-20" value={rep.reporting} onChange={(v) => updateRep({ reporting: v })} />
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-6">
                  <span>DIR OF</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Direction of`} widthClass="w-24" value={rep.dirOf} onChange={(v) => updateRep({ dirOf: v })} />
                  <span>ON</span>
                  <LineInput ariaLabel={`Report ${idx + 1} On Track`} widthClass="w-24" value={rep.onTrack} onChange={(v) => updateRep({ onTrack: v })} />
                  <span>TRACK AT</span>
                  <LineInput ariaLabel={`Report ${idx + 1} At Hours`} widthClass="w-16" value={rep.atHrs} onChange={(v) => updateRep({ atHrs: v })} />
                  <span>HRS DISPR</span>
                  <LineInput ariaLabel={`Report ${idx + 1} Dispatcher`} widthClass="w-24" value={rep.dispr} onChange={(v) => updateRep({ dispr: v })} />
                </div>
              </div>
            );
          })}
        </div>

        {/* RELEASE EC-1 AUTHORITY */}
        <div className="lg:min-w-[760px] space-y-2">
          <div className="font-bold">RELEASE EC-1 AUTHORITY</div>
          <div className="flex flex-wrap items-center gap-2">
            <span>EC-1 NO.</span>
            <LineInput ariaLabel="Release EC-1 No" widthClass="w-20" value={form.release.ec1No} onChange={(v) => setForm({ ...form, release: { ...form.release, ec1No: v } })} />
            <span>TRAIN ID</span>
            <LineInput ariaLabel="Release Train ID" widthClass="w-24" value={form.release.trainId} onChange={(v) => setForm({ ...form, release: { ...form.release, trainId: v } })} />
            <span>ENG.</span>
            <LineInput ariaLabel="Release Engine" widthClass="w-20" value={form.release.eng} onChange={(v) => setForm({ ...form, release: { ...form.release, eng: v } })} />
            <span>EMPLOYEE</span>
            <LineInput ariaLabel="Release Employee" widthClass="w-24" value={form.release.employee} onChange={(v) => setForm({ ...form, release: { ...form.release, employee: v } })} />
            <span>RELEASING</span>
            <LineInput ariaLabel="Releasing" widthClass="w-20" value={form.release.releasing} onChange={(v) => setForm({ ...form, release: { ...form.release, releasing: v } })} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>MY AUTHORITY ON ALL TRACKS FRM/BTW</span>
            <LineInput ariaLabel="Release From Between" widthClass="w-28" value={form.release.allTracksFrmBtw} onChange={(v) => setForm({ ...form, release: { ...form.release, allTracksFrmBtw: v } })} />
            <span>TO/AND</span>
            <LineInput ariaLabel="Release To And" widthClass="w-28" value={form.release.allTracksToAnd} onChange={(v) => setForm({ ...form, release: { ...form.release, allTracksToAnd: v } })} />
            <span>AT</span>
            <LineInput ariaLabel="Release At Hours" widthClass="w-16" value={form.release.atHrs} onChange={(v) => setForm({ ...form, release: { ...form.release, atHrs: v } })} />
            <span>HRS DISPR</span>
            <LineInput ariaLabel="Release At Dispatcher" widthClass="w-20" value={form.release.atDispr} onChange={(v) => setForm({ ...form, release: { ...form.release, atDispr: v } })} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span>EC-1 NO.</span>
              <LineInput ariaLabel="Released EC-1 No" widthClass="w-24" value={form.release.releasedEc1No} onChange={(v) => setForm({ ...form, release: { ...form.release, releasedEc1No: v } })} />
              <span>RELEASED AT</span>
              <LineInput ariaLabel="Released At Hours" widthClass="w-16" value={form.release.releasedAtHours} onChange={(v) => setForm({ ...form, release: { ...form.release, releasedAtHours: v } })} />
              <span>HOURS</span>
            </div>
            <div className="flex items-center gap-2">
              <span>DISPR</span>
              <LineInput ariaLabel="Released Dispatcher" widthClass="w-28" value={form.release.releasedDispr} onChange={(v) => setForm({ ...form, release: { ...form.release, releasedDispr: v } })} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">OK AND EFFECTIVE AT</span>
              <LineInput ariaLabel="OK Effective Hours" widthClass="w-24" value={form.release.okEffectiveHours} onChange={(v) => setForm({ ...form, release: { ...form.release, okEffectiveHours: v } })} />
              <span>HOURS</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span>DISPR</span>
                <LineInput ariaLabel="OK Dispatcher" widthClass="w-28" value={form.release.okDispr} onChange={(v) => setForm({ ...form, release: { ...form.release, okDispr: v } })} />
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600">V 09.26.2010</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
