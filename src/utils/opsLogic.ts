import { LampSpec, SignalCategory, SignalRuleEntry, SignalTerritory, SpeedTier } from '../data/signals';
import { SymbolSeriesCode, TrainSymbolEntry } from '../data/trainSymbols';

export type ThemeMode = 'light' | 'dark';

export function resolveThemePreference(saved: string | null, systemPrefersDark: boolean): ThemeMode {
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

export function getSpeedTierSummary(tier: SpeedTier): { shortLabel: string; detail: string } {
  switch (tier) {
    case 'Normal':
      return { shortLabel: 'Normal · Posted', detail: 'Maximum authorized timetable speed (as posted)' };
    case 'Limited':
      return { shortLabel: 'Limited · 45 MPH', detail: '45 MPH Passenger & Freight' };
    case 'Medium':
      return { shortLabel: 'Medium · 30 MPH', detail: '30 MPH Passenger & Freight' };
    case 'Slow':
      return { shortLabel: 'Slow · 15 MPH', detail: '15 MPH Passenger & Freight' };
    case 'Restricted':
      return { shortLabel: 'Restricted · 15/20 MPH', detail: '15 MPH in Interlocking limits · 20 MPH outside Interlocking' };
    case 'Stop':
      return { shortLabel: 'Stop · 0 MPH', detail: 'Stop before passing signal' };
    case 'Rule':
      return { shortLabel: 'Rule / Sign', detail: 'Follow rule, marker, or roadway sign instruction' };
  }
}

export type HeadingDirection = 'Northbound' | 'Southbound';
export type TrackMode = 'main-1' | 'main-2' | 'single-main';

export interface SignalCallInInput {
  trainSymbol: string;
  signalName: string;
  location: string;
  direction: HeadingDirection;
  trackMode: TrackMode;
  leadLocomotive: string;
}

export function getTrackSideForDirection(direction: HeadingDirection): {
  leftTrack: 'Main Track 1' | 'Main Track 2';
  rightTrack: 'Main Track 1' | 'Main Track 2';
} {
  if (direction === 'Northbound') {
    return { leftTrack: 'Main Track 1', rightTrack: 'Main Track 2' };
  }
  return { leftTrack: 'Main Track 2', rightTrack: 'Main Track 1' };
}

export function formatSignalCallIn(input: SignalCallInInput): string {
  const symbol = input.trainSymbol.trim() || '[TRAIN SYMBOL]';
  const signal = input.signalName.trim() || '[SIGNAL NAME]';
  const location = input.location.trim() || '[CONTROL POINT / LOCATION]';
  const loco = input.leadLocomotive.trim() || '[LEAD LOCOMOTIVE]';

  let trackPhrase = 'on the Main Track 1';
  if (input.trackMode === 'main-2') {
    trackPhrase = 'on the Main Track 2';
  } else if (input.trackMode === 'single-main') {
    trackPhrase = 'on the Main';
  }

  return `${symbol}, ${signal}, ${location}, ${input.direction} ${trackPhrase}, with ${loco}, over.`;
}

export type CrewRole = 'engineer' | 'conductor';
export type AuthorityDirectionMode = 'both directions' | 'one direction';
export type LimitsMode = 'milepost' | 'location';

export interface YardDepartureInput {
  bulletinNumber: string;
  trainCallsign: string;
  crewRole: CrewRole;
  crewLastName: string;
  utcTime: string;
  directionMode: AuthorityDirectionMode;
  limitsMode: LimitsMode;
  fromValue: string;
  toValue: string;
}

export function generateDispatcherBulletinScript(input: YardDepartureInput): {
  line1: string;
  line2: string;
  fullDispatcher: string;
  crewReadback: string;
} {
  const bulletin = input.bulletinNumber.trim() || '00000';
  const callsign = input.trainCallsign.trim() || '[TRAIN CALLSIGN]';
  const lastName = input.crewLastName.trim() || '[LAST NAME]';
  const utc = input.utcTime.trim() || '[UTC TIME]';
  const fromVal = input.fromValue.trim() || (input.limitsMode === 'milepost' ? '[MP START]' : '[LOCATION START]');
  const toVal = input.toValue.trim() || (input.limitsMode === 'milepost' ? '[MP END]' : '[LOCATION END]');

  const line1 = `Got bulletin number ${bulletin}, to the ${callsign}, with ${input.crewRole} ${lastName} on duty at ${utc}.`;
  const line2 =
    input.limitsMode === 'milepost'
      ? `Operate on main track ${input.directionMode}, from milepost ${fromVal} to milepost ${toVal}, over.`
      : `Operate ${input.directionMode}, from ${fromVal} to ${toVal} on the main track, over.`;

  const fullDispatcher = `${line1}\n${line2}`;
  const readbackLine2 =
    input.limitsMode === 'milepost'
      ? `Operate on main track ${input.directionMode}, from milepost ${fromVal} to milepost ${toVal}.`
      : `Operate ${input.directionMode}, from ${fromVal} to ${toVal} on the main track.`;
  const crewReadback = `${callsign} copies bulletin number ${bulletin}, ${input.crewRole} ${lastName} on duty at ${utc}. ${readbackLine2} ${callsign}, over.`;

  return { line1, line2, fullDispatcher, crewReadback };
}

export interface SignalFilterOptions {
  territory: SignalTerritory | 'all';
  category: SignalCategory | 'all';
  query: string;
  lampFilter?: LampSpec[];
}

export function lampListsMatch(candidate: LampSpec[], queryLamps: LampSpec[]): boolean {
  if (queryLamps.length === 0) return true;
  if (candidate.length !== queryLamps.length) return false;
  return queryLamps.every((q, idx) => {
    const c = candidate[idx];
    return c.color === q.color && Boolean(c.flashing) === Boolean(q.flashing);
  });
}

export function filterSignalRules(rules: SignalRuleEntry[], options: SignalFilterOptions): SignalRuleEntry[] {
  const q = options.query.trim().toLowerCase();
  const activeLamps = options.lampFilter?.filter((l) => l.color !== 'D') ?? [];

  return rules.filter((rule) => {
    if (options.territory !== 'all' && rule.territory !== options.territory) {
      return false;
    }
    if (options.category !== 'all' && rule.category !== options.category) {
      return false;
    }
    if (activeLamps.length > 0) {
      const patterns =
        rule.matchPatterns ??
        rule.primaryVariants
          .filter((v): v is Extract<typeof v, { kind: 'color-light' }> => v.kind === 'color-light')
          .map((v) => v.lamps);
      const matchesAnyPattern = patterns.some((pat) => lampListsMatch(pat, activeLamps));
      if (!matchesAnyPattern) return false;
    }
    if (q.length > 0) {
      const haystack = [
        rule.ruleNumber,
        rule.legacyRuleNumber ?? '',
        rule.name,
        rule.indication,
        rule.note ?? '',
        rule.requires ?? '',
        rule.speedTier,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export interface Ec1Line1Row {
  active: boolean;
  trk: string;
  dir: string;
  fromTrack: string;
  toTrack: string;
  canHrs: string;
  canDispr: string;
}

export interface Ec1Line2Row {
  active: boolean;
  at: string;
  fromTrk: string;
  toTrk: string;
}

export interface Ec1Line5Row {
  active: boolean;
  psgrMph: string;
  frtMph: string;
  trk: string;
  mpFrom: string;
  mpTo: string;
  signs: string;
  canHrs: string;
  canDispr: string;
}

export interface Ec1ReportRow {
  ec1No: string;
  trainId: string;
  eng: string;
  employee: string;
  reporting: string;
  dirOf: string;
  onTrack: string;
  atHrs: string;
  dispr: string;
}

export interface Ec1FormData {
  ec1Number: string;
  date: string;
  location: string;
  ceTrainId: string;
  eng: string;
  employee: string;

  line1: {
    '1A': Ec1Line1Row;
    '1B': Ec1Line1Row;
    '1C': Ec1Line1Row;
    '1D': Ec1Line1Row;
  };
  line2: {
    '2A': Ec1Line2Row;
    '2B': Ec1Line2Row;
  };
  line3: {
    active: boolean;
    trks: string;
    mpFrom: string;
    mpTo: string;
    inChargeOf: string;
  };
  line4: {
    untilHrs: string;
    untilDate: string;
    ext1Hrs: string;
    ext1Date: string;
    ext2Hrs: string;
    ext2Date: string;
  };
  line5: {
    '5A': Ec1Line5Row;
    '5B': Ec1Line5Row;
    '5C': Ec1Line5Row;
    '5D': Ec1Line5Row;
    '5E': Ec1Line5Row;
  };
  line6: {
    code6A: boolean;
    code6B: boolean;
    can6AHrs: string;
    can6ADispr: string;
    can6BHrs: string;
    can6BDispr: string;
    roadCrossing: string;
    mp: string;
    trks: string;
    flagger: string;
  };
  line7: {
    active: boolean;
    doNotPass: string;
    canHrs: string;
    canDispr: string;
  };
  line8: {
    active: boolean;
    mp: string;
    trks: string;
    canHrs: string;
    canDispr: string;
  };
  line9: {
    heatWarning: boolean;
    flashFloodWarning: boolean;
    can9AHrs: string;
    can9ADispr: string;
    can9BHrs: string;
    can9BDispr: string;
    effectTrksOn: string;
    effectSdOn: string;
    effectTrksBtw: string;
    effectMpFrom: string;
    effectMpTo: string;
    effectSdBtw: string;
  };
  line10: {
    disprMessages: string;
  };
  line11: {
    otherInstructions: string;
  };
  reports: Ec1ReportRow[];
  release: {
    ec1No: string;
    trainId: string;
    eng: string;
    employee: string;
    releasing: string;
    allTracksFrmBtw: string;
    allTracksToAnd: string;
    atHrs: string;
    atDispr: string;
    releasedEc1No: string;
    releasedAtHours: string;
    releasedDispr: string;
    okEffectiveHours: string;
    okDispr: string;
  };
}

const emptyLine1Row = (): Ec1Line1Row => ({
  active: false,
  trk: '',
  dir: '',
  fromTrack: '',
  toTrack: '',
  canHrs: '',
  canDispr: '',
});

const emptyLine5Row = (): Ec1Line5Row => ({
  active: false,
  psgrMph: '',
  frtMph: '',
  trk: '',
  mpFrom: '',
  mpTo: '',
  signs: '',
  canHrs: '',
  canDispr: '',
});

const emptyReportRow = (): Ec1ReportRow => ({
  ec1No: '',
  trainId: '',
  eng: '',
  employee: '',
  reporting: '',
  dirOf: '',
  onTrack: '',
  atHrs: '',
  dispr: '',
});

export function createEmptyEc1Form(): Ec1FormData {
  return {
    ec1Number: '',
    date: '',
    location: '',
    ceTrainId: '',
    eng: '',
    employee: '',
    line1: {
      '1A': emptyLine1Row(),
      '1B': emptyLine1Row(),
      '1C': emptyLine1Row(),
      '1D': emptyLine1Row(),
    },
    line2: {
      '2A': { active: false, at: '', fromTrk: '', toTrk: '' },
      '2B': { active: false, at: '', fromTrk: '', toTrk: '' },
    },
    line3: { active: false, trks: '', mpFrom: '', mpTo: '', inChargeOf: '' },
    line4: { untilHrs: '', untilDate: '', ext1Hrs: '', ext1Date: '', ext2Hrs: '', ext2Date: '' },
    line5: {
      '5A': emptyLine5Row(),
      '5B': emptyLine5Row(),
      '5C': emptyLine5Row(),
      '5D': emptyLine5Row(),
      '5E': emptyLine5Row(),
    },
    line6: {
      code6A: false,
      code6B: false,
      can6AHrs: '',
      can6ADispr: '',
      can6BHrs: '',
      can6BDispr: '',
      roadCrossing: '',
      mp: '',
      trks: '',
      flagger: '',
    },
    line7: { active: false, doNotPass: '', canHrs: '', canDispr: '' },
    line8: { active: false, mp: '', trks: '', canHrs: '', canDispr: '' },
    line9: {
      heatWarning: false,
      flashFloodWarning: false,
      can9AHrs: '',
      can9ADispr: '',
      can9BHrs: '',
      can9BDispr: '',
      effectTrksOn: '',
      effectSdOn: '',
      effectTrksBtw: '',
      effectMpFrom: '',
      effectMpTo: '',
      effectSdBtw: '',
    },
    line10: { disprMessages: '' },
    line11: { otherInstructions: '' },
    reports: [emptyReportRow(), emptyReportRow(), emptyReportRow(), emptyReportRow()],
    release: {
      ec1No: '',
      trainId: '',
      eng: '',
      employee: '',
      releasing: '',
      allTracksFrmBtw: '',
      allTracksToAnd: '',
      atHrs: '',
      atDispr: '',
      releasedEc1No: '',
      releasedAtHours: '',
      releasedDispr: '',
      okEffectiveHours: '',
      okDispr: '',
    },
  };
}

export function createSampleEc1Form(): Ec1FormData {
  const base = createEmptyEc1Form();
  return {
    ...base,
    ec1Number: '48219',
    date: '12/07/26',
    location: 'WAYCROSS YARD',
    ceTrainId: 'L742-07',
    eng: 'CSXT 4412',
    employee: 'MILLER',
    line1: {
      ...base.line1,
      '1A': {
        active: true,
        trk: 'MAIN 1',
        dir: 'BOTH',
        fromTrack: 'MP 582.0',
        toTrack: 'MP 594.5',
        canHrs: '',
        canDispr: '',
      },
    },
    line4: {
      ...base.line4,
      untilHrs: '1830',
      untilDate: '12/07/26',
    },
    line5: {
      ...base.line5,
      '5A': {
        active: true,
        psgrMph: '25',
        frtMph: '25',
        trk: 'MAIN 1',
        mpFrom: '586.2',
        mpTo: '587.0',
        signs: 'YES',
        canHrs: '',
        canDispr: '',
      },
    },
    line8: {
      active: true,
      mp: '589.4',
      trks: 'MAIN 1',
      canHrs: '',
      canDispr: '',
    },
    line11: {
      otherInstructions: 'SWITCH INDUSTRY SPUR AT NAHUNTA. REPORT CLEAR OF MAIN TRACK UPON COMPLETION.',
    },
    release: {
      ...base.release,
      okEffectiveHours: '1415',
      okDispr: 'J. CARTER',
    },
  };
}

export function formatEc1TextSummary(form: Ec1FormData): string {
  const lines: string[] = [
    `CSX FORM EC-1 | NO: ${form.ec1Number || 'N/A'} | DATE: ${form.date || 'N/A'} | LOC: ${form.location || 'N/A'}`,
    `C&E TRAIN ID: ${form.ceTrainId || 'N/A'} | ENG: ${form.eng || 'N/A'} | EMPLOYEE: ${form.employee || 'N/A'}`,
  ];

  (['1A', '1B', '1C', '1D'] as const).forEach((key) => {
    const r = form.line1[key];
    if (r.active || r.trk || r.fromTrack || r.toTrack) {
      lines.push(
        `${key}: OPR ON ${r.trk || '___'} TRK ${r.dir || '___'} DIR FRM/BTW ${r.fromTrack || '___'} TO/AND ${r.toTrack || '___'}`
      );
    }
  });

  (['2A', '2B'] as const).forEach((key) => {
    const r = form.line2[key];
    if (r.active || r.at) {
      lines.push(`${key}: CROSS OVER AT ${r.at || '___'} FROM ${r.fromTrk || '___'} TRK TO ${r.toTrk || '___'} TRK`);
    }
  });

  if (form.line3.active || form.line3.trks) {
    lines.push(
      `3: ${form.line3.trks || '___'} TRK(S) O.O.S. BTW MP ${form.line3.mpFrom || '___'} AND MP ${form.line3.mpTo || '___'} IN CHARGE OF ${form.line3.inChargeOf || '___'}`
    );
  }

  if (form.line4.untilHrs) {
    lines.push(`4: UNTIL ${form.line4.untilHrs} HRS ${form.line4.untilDate}`);
  }

  (['5A', '5B', '5C', '5D', '5E'] as const).forEach((key) => {
    const r = form.line5[key];
    if (r.active || r.frtMph || r.mpFrom) {
      lines.push(
        `${key}: DO NOT EXCEED ${r.psgrMph || '--'}/${r.frtMph || '--'} MPH ON ${r.trk || '___'} TRK BTW MP ${r.mpFrom || '___'} AND MP ${r.mpTo || '___'} SIGNS ${r.signs || '___'}`
      );
    }
  });

  if (form.line6.code6A || form.line6.code6B) {
    const mode = form.line6.code6A ? '6A ACTIVATION FAILURE (Stop & Protect)' : '6B FALSE/PARTIAL ACTIVATION (Max 15 MPH)';
    lines.push(`6: ${mode} AT ${form.line6.roadCrossing || '___'} MP ${form.line6.mp || '___'} TRK ${form.line6.trks || '___'}`);
  }

  if (form.line7.active || form.line7.doNotPass) {
    lines.push(`7: DO NOT PASS ${form.line7.doNotPass || '___'} WITHOUT PERMISSION OF DISPATCHER`);
  }

  if (form.line8.active || form.line8.mp) {
    lines.push(`8: DD AT MP ${form.line8.mp || '___'} ON ${form.line8.trks || '___'} TRK(S) TEMPORARILY REMOVED FROM SERVICE`);
  }

  if (form.line9.heatWarning || form.line9.flashFloodWarning || form.line9.effectTrksOn || form.line9.effectTrksBtw) {
    const warnings = [
      form.line9.heatWarning ? '9A HEAT WARNING' : '',
      form.line9.flashFloodWarning ? '9B FLASH FLOOD WARNING' : '',
    ]
      .filter(Boolean)
      .join(' & ');
    lines.push(
      `9: ${warnings || 'WARNING'} | ON ${form.line9.effectTrksOn || form.line9.effectTrksBtw || '___'} TRK(S) ${form.line9.effectSdOn || form.line9.effectSdBtw || ''} SD`
    );
  }

  if (form.line10.disprMessages) {
    lines.push(`10: DISPR MESSAGE(S) ${form.line10.disprMessages} IS/ARE ANNULLED`);
  }

  if (form.line11.otherInstructions) {
    lines.push(`11: ${form.line11.otherInstructions}`);
  }

  form.reports.forEach((rep, idx) => {
    if (rep.ec1No || rep.trainId || rep.reporting) {
      lines.push(
        `REPORT ${idx + 1}: EC-1 ${rep.ec1No || '___'} | TRAIN ${rep.trainId || '___'} | REPORTING ${rep.reporting || '___'} AT ${rep.atHrs || '___'} HRS`
      );
    }
  });

  if (form.release.releasing || form.release.releasedEc1No || form.release.releasedAtHours) {
    lines.push(
      `RELEASE: EC-1 ${form.release.ec1No || form.release.releasedEc1No || '___'} | RELEASING ${form.release.releasing || '___'} | AT ${form.release.releasedAtHours || form.release.atHrs || '___'} HRS | DISPR ${form.release.releasedDispr || form.release.atDispr || '___'}`
    );
  }

  if (form.release.okEffectiveHours || form.release.okDispr) {
    lines.push(`OK AND EFFECTIVE AT ${form.release.okEffectiveHours || '___'} HOURS | DISPR: ${form.release.okDispr || '___'}`);
  }

  return lines.join('\n');
}

export type SymbolFrequencyBucket = 'all' | 'daily' | 'as-needed' | 'scheduled' | 'abolished' | 'unspecified';
export type SymbolStatusFilter = 'all' | 'active' | 'abolished';

export interface TrainSymbolFilterOptions {
  series: SymbolSeriesCode | 'all';
  subSeries: string | 'all';
  frequency: SymbolFrequencyBucket;
  status: SymbolStatusFilter;
  railroad: string | 'all';
  state: string | 'all';
  query: string;
}

export function classifySymbolFrequency(
  frequency: string,
  abolished?: boolean
): Exclude<SymbolFrequencyBucket, 'all'> {
  const f = frequency.trim();
  if (abolished || /\b(abolished|inactive)\b/i.test(f)) {
    return 'abolished';
  }
  if (!f) {
    return 'unspecified';
  }
  if (/^daily\b/i.test(f)) {
    return 'daily';
  }
  if (/^as[\s-]+needed$/i.test(f)) {
    return 'as-needed';
  }
  return 'scheduled';
}

export function normalizeRailroadGroup(railroad?: string): string {
  const r = (railroad ?? '').trim();
  if (!r) return '';
  if (r === 'NS' || r === 'Norfolk Southern') return 'Norfolk Southern (NS)';
  return r;
}

const VALID_STATE_CODES = new Set([
  'AL', 'CT', 'DC', 'DE', 'FL', 'GA', 'IL', 'IN', 'KY', 'LA', 'MA', 'MD',
  'ME', 'MI', 'MS', 'NC', 'NH', 'NJ', 'NY', 'OH', 'ON', 'PA', 'QC', 'SC',
  'TN', 'VA', 'WV',
]);

export function extractStateCodes(origin: string, destination: string): string[] {
  const combined = `${origin} | ${destination}`;
  const found = new Set<string>();
  const re = /,\s*([A-Z]{2})\b/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(combined)) !== null) {
    if (VALID_STATE_CODES.has(match[1])) {
      found.add(match[1]);
    }
  }
  return [...found];
}

export function filterTrainSymbols(
  symbols: TrainSymbolEntry[],
  options: TrainSymbolFilterOptions
): TrainSymbolEntry[] {
  const q = options.query.trim().toLowerCase();

  return symbols.filter((entry) => {
    if (options.series !== 'all' && entry.series !== options.series) {
      return false;
    }
    if (options.subSeries !== 'all' && entry.subSeries !== options.subSeries) {
      return false;
    }
    if (options.status === 'active' && entry.abolished) {
      return false;
    }
    if (options.status === 'abolished' && !entry.abolished) {
      return false;
    }
    if (options.frequency !== 'all') {
      if (classifySymbolFrequency(entry.frequency, entry.abolished) !== options.frequency) {
        return false;
      }
    }
    if (options.railroad !== 'all') {
      if (normalizeRailroadGroup(entry.railroad) !== options.railroad) {
        return false;
      }
    }
    if (options.state !== 'all') {
      const states = extractStateCodes(entry.origin, entry.destination);
      if (!states.includes(options.state)) {
        return false;
      }
    }
    if (q.length > 0) {
      const haystack = [
        entry.symbol,
        entry.origin,
        entry.destination,
        entry.frequency,
        entry.notes,
        entry.formerSymbol ?? '',
        entry.railroad ?? '',
        entry.subSeries ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}
