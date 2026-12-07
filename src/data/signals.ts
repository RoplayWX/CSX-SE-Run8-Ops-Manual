export type LampColor = 'G' | 'Y' | 'R' | 'W' | 'D';

export interface LampSpec {
  color: LampColor;
  flashing?: boolean;
}

export type SignalRenderVariant =
  | {
      kind: 'color-light';
      lamps: LampSpec[];
      numberPlate?: boolean;
      barPlate?: boolean;
      limitedMarker?: boolean;
      plaque?: 'P' | 'C' | 'S' | 'G' | 'DS' | 'A' | 'SP' | 'C-circle' | 'N-circle';
      arrowBadge?: boolean;
      asterisk?: boolean;
    }
  | {
      kind: 'cpl';
      center: LampColor;
      centerFlashing?: boolean;
      topMarker?: LampSpec;
      bottomMarker?: LampSpec;
      sideMarker?: { position: 'top-right' | 'bottom-right' | 'bottom-left'; lamp: LampSpec };
      limitedMarker?: boolean;
      numberPlate?: boolean;
      plaque?: 'G';
      dwarf?: boolean;
    }
  | {
      kind: 'prr';
      upper: 'vert-g' | 'diag-y' | 'horiz-y' | 'horiz-r' | 'diag-w' | 'none';
      upperFlashing?: boolean;
      lower?: 'vert-g' | 'vert-y' | 'diag-y' | 'horiz-r' | 'diag-w' | 'dot-y' | 'dot-w' | 'none';
      lowerFlashing?: boolean;
      limitedMarker?: boolean;
      numberPlate?: boolean;
      plaque?: 'DS' | 'A' | 'SP';
      dwarf?: boolean;
    }
  | {
      kind: 'dwarf-color';
      lamps: LampSpec[];
      barPlate?: boolean;
      numberPlate?: boolean;
      plaque?: 'P' | 'C' | 'S' | 'G';
    }
  | {
      kind: 'semaphore';
      blade: 'distant-yellow';
      numberPlate: boolean;
    }
  | {
      kind: 'diagram';
      diagramType: 'doll-arms' | 'bracketed' | 'conrail-doll' | 'conrail-bracketed';
    }
  | {
      kind: 'sign';
      signType:
        | 'distant-d'
        | 'delay-in-block'
        | 'app-marker'
        | 'perm-reduce-speed'
        | 'perm-end-restriction'
        | 'temp-reduce-speed'
        | 'temp-end-restriction'
        | 'warning-sign'
        | 'conditional-stop'
        | 'twc-station';
    };

export type SignalTerritory = 'standard' | 'conrail';
export type SignalCategory = 'aspect' | 'marker' | 'sign';
export type SpeedTier = 'Normal' | 'Limited' | 'Medium' | 'Slow' | 'Restricted' | 'Stop' | 'Rule';

export interface SignalRuleEntry {
  id: string;
  territory: SignalTerritory;
  ruleNumber: string;
  legacyRuleNumber?: string;
  name: string;
  category: SignalCategory;
  speedTier: SpeedTier;
  indication: string;
  note?: string;
  requires?: string;
  primaryVariants: SignalRenderVariant[];
  dwarfVariants?: SignalRenderVariant[];
  legacyVariants?: SignalRenderVariant[];
  legacyDwarfVariants?: SignalRenderVariant[];
  /** Canonical primary color-light lamp sequence for interactive lamp matching */
  matchPatterns?: LampSpec[][];
}

export const SIGNAL_SPEED_LIMITS = [
  { name: 'Normal Speed', passenger: 'as posted', freight: 'as posted', notes: 'Maximum authorized timetable speed.' },
  { name: 'Limited Speed', passenger: '45 MPH', freight: '45 MPH', notes: 'Through turnouts, crossovers, sidings, or approaching next signal.' },
  { name: 'Medium Speed', passenger: '30 MPH', freight: '30 MPH', notes: 'Through turnouts, crossovers, sidings, and over power-operated switches.' },
  { name: 'Slow Speed', passenger: '15 MPH', freight: '15 MPH', notes: 'Through turnouts, crossovers, sidings, and over power-operated switches.' },
  {
    name: 'Restricted Speed (not in Interlocking limits)',
    passenger: '20 MPH',
    freight: '20 MPH',
    notes: 'Stop within 1/2 range of vision short of train, car, equipment, obstruction, Stop signal, derail, or improperly lined switch.',
  },
  {
    name: 'Restricted Speed (in Interlocking limits)',
    passenger: '15 MPH',
    freight: '15 MPH',
    notes: 'Not to exceed 15 MPH until entire movement clears turnouts, crossovers, and power-operated switches.',
  },
] as const;

export const RESTRICTED_SPEED_DEFINITION =
  'A speed that permits stopping within one-half the range of vision. It also permits stopping short of a train, a car, on-track equipment, an obstruction, a Stop signal, a derail, or an improperly lined switch. It permits looking out for broken rail. It is not to exceed 15 MPH until the entire movement clears turnouts, crossovers, and power-operated switches; otherwise it does not exceed 20 MPH.';

export const SIGNAL_RULES: SignalRuleEntry[] = [
  // =====================================================================
  // PAGE 1: STANDARD NEW INSTALLATIONS, AND FORMER SCL & C&O LINES
  // =====================================================================
  {
    id: 'std-1281',
    territory: 'standard',
    ruleNumber: '1281',
    legacyRuleNumber: 'C1281',
    name: 'CLEAR',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' }, dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'G' }], barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'D' }, { color: 'R' }], barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }, { color: 'R' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'G' }], barPlate: true }],
    matchPatterns: [
      [{ color: 'G' }],
      [{ color: 'G' }, { color: 'R' }],
      [{ color: 'G' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1281-b',
    territory: 'standard',
    ruleNumber: '1281-B',
    legacyRuleNumber: 'C1281-B',
    name: 'APPROACH LIMITED',
    category: 'aspect',
    speedTier: 'Limited',
    indication: 'Proceed, approaching next signal not exceeding Limited speed.',
    requires: 'Requires Limited Marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }, { color: 'R' }], limitedMarker: true },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W', flashing: true } },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' }, limitedMarker: true },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W', flashing: true }, dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }, { color: 'D' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] }],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'G', flashing: true }],
      [{ color: 'Y' }, { color: 'G', flashing: true }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1281-c',
    territory: 'standard',
    ruleNumber: '1281-C',
    legacyRuleNumber: 'C1281-C',
    name: 'LIMITED CLEAR',
    category: 'aspect',
    speedTier: 'Limited',
    indication: 'Limited speed through turnouts, crossovers, sidings, and over power-operated switches, then proceed.',
    requires: 'Requires Limited Marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }, { color: 'R' }], limitedMarker: true },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W', flashing: true } },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W' }, limitedMarker: true },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'G', flashing: true }] },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W', flashing: true }, dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }, { color: 'D' }] },
    ],
    matchPatterns: [
      [{ color: 'R' }, { color: 'G', flashing: true }],
      [{ color: 'R' }, { color: 'G', flashing: true }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1281-d',
    territory: 'standard',
    ruleNumber: '1281-D',
    legacyRuleNumber: 'C1281-D',
    name: 'LIMITED APPROACH',
    category: 'aspect',
    speedTier: 'Limited',
    indication: 'Limited speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed, prepared to stop at next signal.',
    requires: 'Requires Limited Marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y', flashing: true }, { color: 'R' }], limitedMarker: true },
      { kind: 'cpl', center: 'Y', bottomMarker: { color: 'W', flashing: true } },
      { kind: 'cpl', center: 'Y', bottomMarker: { color: 'W' }, limitedMarker: true },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'Y', flashing: true }] },
      { kind: 'cpl', center: 'Y', bottomMarker: { color: 'W', flashing: true }, dwarf: true },
    ],
    legacyVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y', flashing: true }, { color: 'Y' }] }],
    matchPatterns: [
      [{ color: 'R' }, { color: 'Y', flashing: true }],
      [{ color: 'R' }, { color: 'Y', flashing: true }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1282',
    territory: 'standard',
    ruleNumber: '1282',
    legacyRuleNumber: 'C1282',
    name: 'APPROACH MEDIUM',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Proceed, approaching next signal not exceeding Medium speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G' }] },
      { kind: 'cpl', center: 'G', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }, { color: 'D' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G' }] }],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'G' }],
      [{ color: 'Y' }, { color: 'G' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1282-a',
    territory: 'standard',
    ruleNumber: '1282-A',
    name: 'ADVANCE APPROACH',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed, prepared to stop at second signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'Y' }, { color: 'R' }] },
    ],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'Y' }],
      [{ color: 'Y' }, { color: 'Y' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1283',
    territory: 'standard',
    ruleNumber: '1283',
    legacyRuleNumber: 'C1283',
    name: 'MEDIUM CLEAR',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Medium speed through turnouts, crossovers, sidings, and over power-operated switches, then proceed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'G' }] },
      { kind: 'cpl', center: 'G', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }, { color: 'D' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'G', flashing: true }] }],
    matchPatterns: [
      [{ color: 'R' }, { color: 'G' }],
      [{ color: 'R' }, { color: 'G' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1283-a',
    territory: 'standard',
    ruleNumber: '1283-A',
    legacyRuleNumber: 'C1283-A',
    name: 'MEDIUM APPROACH MEDIUM',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Medium speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed, approaching next signal not exceeding Medium speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'cpl', center: 'G', sideMarker: { position: 'bottom-left', lamp: { color: 'W' } } },
    ],
    dwarfVariants: [{ kind: 'cpl', center: 'G', sideMarker: { position: 'bottom-left', lamp: { color: 'W' } }, dwarf: true }],
    legacyVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'G', flashing: true }] }],
    matchPatterns: [[{ color: 'R' }, { color: 'Y' }, { color: 'G', flashing: true }]],
  },
  {
    id: 'std-1283-b',
    territory: 'standard',
    ruleNumber: '1283-B',
    legacyRuleNumber: 'C1283-B',
    name: 'MEDIUM APPROACH SLOW',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Medium Speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed, approaching next signal not exceeding Slow speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'G' }] },
      { kind: 'cpl', center: 'G', sideMarker: { position: 'bottom-right', lamp: { color: 'Y' } } },
    ],
    dwarfVariants: [{ kind: 'cpl', center: 'G', sideMarker: { position: 'bottom-right', lamp: { color: 'Y' } }, dwarf: true }],
    legacyVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'G' }] }],
    matchPatterns: [[{ color: 'R' }, { color: 'Y' }, { color: 'G' }]],
  },
  {
    id: 'std-1283-c',
    territory: 'standard',
    ruleNumber: '1283-C',
    name: 'MEDIUM ADVANCE APPROACH',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Medium speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed, prepared to stop at second signal.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'Y' }] }],
    dwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'Y' }] }],
    matchPatterns: [[{ color: 'R' }, { color: 'Y' }, { color: 'Y' }]],
  },
  {
    id: 'std-1284',
    territory: 'standard',
    ruleNumber: '1284',
    legacyRuleNumber: 'C1284',
    name: 'APPROACH SLOW',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Proceed, approaching next signal not exceeding Slow speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'D' }, { color: 'G' }] },
      { kind: 'cpl', center: 'G', sideMarker: { position: 'top-right', lamp: { color: 'Y' } } },
    ],
    dwarfVariants: [{ kind: 'cpl', center: 'G', sideMarker: { position: 'top-right', lamp: { color: 'Y' } }, dwarf: true }],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'Y' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'G' }] },
    ],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'R' }, { color: 'G' }],
      [{ color: 'Y' }, { color: 'D' }, { color: 'G' }],
    ],
  },
  {
    id: 'std-1285',
    territory: 'standard',
    ruleNumber: '1285',
    legacyRuleNumber: 'C1285',
    name: 'APPROACH',
    category: 'aspect',
    speedTier: 'Medium',
    indication:
      'Proceed prepared to stop at the next signal. Trains exceeding Medium speed must immediately begin reduction to Medium speed as soon as the engine passes the Approach Signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }], arrowBadge: true },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }], barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'D' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'cpl', center: 'Y', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [{ kind: 'cpl', center: 'Y', topMarker: { color: 'W' }, dwarf: true }],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }], barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'D' }], barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'D' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y' }], barPlate: true }],
    matchPatterns: [
      [{ color: 'Y' }],
      [{ color: 'Y' }, { color: 'R' }],
      [{ color: 'Y' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1285-a',
    territory: 'standard',
    ruleNumber: '1285-A',
    name: 'DISTANT SIGNAL',
    category: 'aspect',
    speedTier: 'Rule',
    indication: 'Approach next signal prepared to stop.',
    note: 'This signal provides information only about the next signal, not conditions of the track ahead.',
    requires: 'Requires pointed or fishtail semaphore blade, and number plate, as shown.',
    primaryVariants: [{ kind: 'semaphore', blade: 'distant-yellow', numberPlate: true }],
  },
  {
    id: 'std-1286',
    territory: 'standard',
    ruleNumber: '1286',
    legacyRuleNumber: 'C1286',
    name: 'MEDIUM APPROACH',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Medium speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed, prepared to stop at next signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'R' }] },
      { kind: 'cpl', center: 'Y', bottomMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'Y' }] },
      { kind: 'cpl', center: 'Y', dwarf: true },
    ],
    legacyVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'Y' }] }],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y', flashing: true }] }],
    matchPatterns: [
      [{ color: 'R' }, { color: 'Y' }],
      [{ color: 'R' }, { color: 'Y' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1287',
    territory: 'standard',
    ruleNumber: '1287',
    legacyRuleNumber: 'C1287',
    name: 'SLOW CLEAR',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Slow speed through turnouts and crossovers, sidings, and over power-operated switches, then proceed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'G' }] },
      { kind: 'cpl', center: 'G', centerFlashing: true },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', centerFlashing: true, dwarf: true },
    ],
    legacyVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'G' }] }],
    legacyDwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'R' }] },
    ],
    matchPatterns: [[{ color: 'R' }, { color: 'R' }, { color: 'G' }]],
  },
  {
    id: 'std-1287-a',
    territory: 'standard',
    ruleNumber: '1287-A',
    name: 'SLOW APPROACH SLOW',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Slow speed through turnouts, crossovers, sidings, and over power-operated switches; then proceed approaching next signal not exceeding Slow speed.',
    primaryVariants: [{ kind: 'cpl', center: 'G' }],
    dwarfVariants: [{ kind: 'cpl', center: 'G', dwarf: true }],
  },
  {
    id: 'std-1288',
    territory: 'standard',
    ruleNumber: '1288',
    legacyRuleNumber: 'C1288',
    name: 'SLOW APPROACH',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Slow speed through turnouts and crossovers, sidings, and over power-operated switches; then proceed, prepared to stop at next signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'Y' }] },
      { kind: 'cpl', center: 'Y' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'cpl', center: 'Y', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'Y' }] },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'R' }] }],
    matchPatterns: [[{ color: 'R' }, { color: 'R' }, { color: 'Y' }]],
  },
  {
    id: 'std-1290',
    territory: 'standard',
    ruleNumber: '1290',
    legacyRuleNumber: 'C1290',
    name: 'RESTRICTING',
    category: 'aspect',
    speedTier: 'Restricted',
    indication: 'Proceed at Restricted speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'W' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'W' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'W' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'W' }] },
      { kind: 'cpl', center: 'W' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'W' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'W' }, { color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'W' }] },
      { kind: 'cpl', center: 'W', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'W' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'W' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'W' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'W' }] },
    ],
    legacyDwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'Y' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'W' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'W' }, { color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'W' }] },
    ],
    matchPatterns: [
      [{ color: 'W' }],
      [{ color: 'R' }, { color: 'W' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'W' }],
    ],
  },
  {
    id: 'std-1291',
    territory: 'standard',
    ruleNumber: '1291',
    legacyRuleNumber: 'C1291',
    name: 'RESTRICTED PROCEED',
    category: 'aspect',
    speedTier: 'Restricted',
    indication: 'Proceed at Restricted speed.',
    requires: 'Requires number plate and/or Permissive marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }], numberPlate: true, barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'D' }, { color: 'R' }], numberPlate: true, asterisk: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'P', asterisk: true },
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'P' },
      { kind: 'cpl', center: 'R', numberPlate: true },
      { kind: 'cpl', center: 'R', topMarker: { color: 'W' } },
      { kind: 'cpl', center: 'R', bottomMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }], plaque: 'P' },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'cpl', center: 'R', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'D' }, { color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }], plaque: 'P' },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'R' }], numberPlate: true }],
    matchPatterns: [
      [{ color: 'R' }],
      [{ color: 'R' }, { color: 'R' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1292',
    territory: 'standard',
    ruleNumber: '1292',
    legacyRuleNumber: 'C1292',
    name: 'STOP',
    category: 'aspect',
    speedTier: 'Stop',
    indication: 'Stop before passing the signal. See Rule 504.27.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'cpl', center: 'R' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }] },
      { kind: 'cpl', center: 'R', dwarf: true },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }] },
    ],
    legacyDwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }] },
    ],
    matchPatterns: [
      [{ color: 'R' }],
      [{ color: 'R' }, { color: 'R' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'std-1293',
    territory: 'standard',
    ruleNumber: '1293',
    name: 'STOP AND CHECK',
    category: 'aspect',
    speedTier: 'Stop',
    indication:
      'Stop and check position of drawbridge, spring switch, derails, or gates protecting railroad crossings. If way is clear and drawbridge, spring switch, derails, or gate are in proper position, proceed at Restricted speed.',
    requires: 'Requires Check signal marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'C' },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'C' },
    ],
    dwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'R' }], plaque: 'C' }],
  },
  {
    id: 'std-1294',
    territory: 'standard',
    ruleNumber: '1294',
    name: 'STOP AND OPEN SWITCH',
    category: 'aspect',
    speedTier: 'Stop',
    indication: 'Stop and open hand-operated switch.',
    note: 'Features an illuminated "S" marker.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'S' },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'S' },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }], plaque: 'S' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'S' },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }], plaque: 'S' },
    ],
  },
  {
    id: 'std-1298',
    territory: 'standard',
    ruleNumber: '1298',
    legacyRuleNumber: 'C1298',
    name: 'GRADE',
    category: 'aspect',
    speedTier: 'Restricted',
    indication: 'Proceed at Restricted speed.',
    requires: 'Requires Grade marker, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'G' },
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'G', barPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'G' },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }], plaque: 'G' },
      { kind: 'cpl', center: 'R', plaque: 'G' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }], plaque: 'G' },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }], plaque: 'G' },
    ],
    legacyVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }], plaque: 'G' },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'D' }], plaque: 'G' },
    ],
    legacyDwarfVariants: [{ kind: 'dwarf-color', lamps: [{ color: 'R' }], plaque: 'G' }],
  },
  // Standard Markers & Signs
  {
    id: 'std-1296',
    territory: 'standard',
    ruleNumber: '1296 / C1296',
    name: 'DOLL ARMS',
    category: 'marker',
    speedTier: 'Rule',
    indication:
      'One or more tracks intervene between the signal and the track governed by the signal. When more than one track intervenes, the number of doll arms, with or without blue lights or reflectors, is correspondingly increased.',
    primaryVariants: [{ kind: 'diagram', diagramType: 'doll-arms' }],
  },
  {
    id: 'std-1297',
    territory: 'standard',
    ruleNumber: '1297 / C1297',
    name: 'ADJACENT OR BRACKETED SIGNALS',
    category: 'marker',
    speedTier: 'Rule',
    indication: 'The right-hand signal governs the right-hand track, and the left-hand signal governs the left-hand track.',
    primaryVariants: [{ kind: 'diagram', diagramType: 'bracketed' }],
  },
  {
    id: 'std-distant-marker',
    territory: 'standard',
    ruleNumber: 'DISTANT MARKER',
    name: 'DISTANT SIGNAL MARKER',
    category: 'marker',
    speedTier: 'Rule',
    indication: 'Visual reminder to push-pull (passenger) trains.',
    note: 'Located on or near the mast of distant signals in territory where push-pull trains operate, cab signals are not in service, and the maximum speed of trains exceeds 30 MPH.',
    primaryVariants: [{ kind: 'sign', signType: 'distant-d' }],
  },
  {
    id: 'std-dib',
    territory: 'standard',
    ruleNumber: 'CR1298-A',
    name: 'DELAY IN BLOCK SIGN',
    category: 'marker',
    speedTier: 'Rule',
    indication: 'Visual reminder to push-pull trains that the rules governing being delayed or stopped in a block apply to station stops made at this location.',
    note: 'Located at or near the end of passenger stations in blocks between distant signals and home signals in territory push-pull trains operate, cab signals are not in service, and the maximum speed of trains exceeds 30 MPH.',
    primaryVariants: [{ kind: 'sign', signType: 'delay-in-block' }],
  },
  {
    id: 'std-1295',
    territory: 'standard',
    ruleNumber: '1295 / C1295',
    name: 'APP MARKER',
    category: 'marker',
    speedTier: 'Rule',
    indication:
      'When displayed, proceed approaching next signal as authorized by the aspect shown. If the signal is dark, proceed prepared to stop at next signal, until it can be plainly seen that indication of next signal allows train to proceed.',
    note: 'A signal equipped with "APP" marker provides information only about the next signal, not conditions of the track ahead.',
    primaryVariants: [{ kind: 'sign', signType: 'app-marker' }],
  },
  {
    id: 'std-300-perm-reduce',
    territory: 'standard',
    ruleNumber: '300 / 303.1',
    name: 'PERMANENT REDUCE SPEED SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication:
      'Reduce speed as required in Special Instructions. When one speed is shown, it indicates the speed for all trains. When two speeds are shown, the higher speed indicates the speed permitted for passenger trains and the lower speed indicates the speed permitted for other trains. If the same speed restriction applies to all tracks, only one sign may be used.',
    primaryVariants: [{ kind: 'sign', signType: 'perm-reduce-speed' }],
  },
  {
    id: 'std-300-perm-end',
    territory: 'standard',
    ruleNumber: '300 / 303.1 (END)',
    name: 'PERMANENT END RESTRICTION SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication: 'Resume speed after rear of train has passed this sign.',
    primaryVariants: [{ kind: 'sign', signType: 'perm-end-restriction' }],
  },
  {
    id: 'std-303-2-temp-reduce',
    territory: 'standard',
    ruleNumber: '300 / 303.2',
    name: 'TEMPORARY REDUCE SPEED SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication: 'Reduce speed as required.',
    primaryVariants: [{ kind: 'sign', signType: 'temp-reduce-speed' }],
  },
  {
    id: 'std-303-2-temp-end',
    territory: 'standard',
    ruleNumber: '300 / 303.2 (END)',
    name: 'TEMPORARY END RESTRICTION SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication: 'Resume speed after rear of train has passed this sign.',
    primaryVariants: [{ kind: 'sign', signType: 'temp-end-restriction' }],
  },
  {
    id: 'std-707-warn',
    territory: 'standard',
    ruleNumber: '707 (WARN)',
    name: 'WARNING SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication: 'Prepare to stop or reduce speed, as required.',
    primaryVariants: [{ kind: 'sign', signType: 'warning-sign' }],
  },
  {
    id: 'std-707-stop',
    territory: 'standard',
    ruleNumber: '707 (STOP)',
    name: 'CONDITIONAL STOP SIGN',
    category: 'sign',
    speedTier: 'Stop',
    indication: 'Stop before entering limits, unless permission to enter limits is obtained.',
    primaryVariants: [{ kind: 'sign', signType: 'conditional-stop' }],
  },

  // =====================================================================
  // PAGE 2: FORMER CONRAIL LINES (CR12XX)
  // =====================================================================
  {
    id: 'cr-1281',
    territory: 'conrail',
    ruleNumber: 'CR1281',
    name: 'CLEAR',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'G' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'vert-g' },
      { kind: 'prr', upper: 'diag-y', lower: 'vert-g' },
      { kind: 'prr', upper: 'vert-g', lower: 'vert-g' },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'G' }] },
      { kind: 'prr', upper: 'vert-g', dwarf: true },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'G' }, { color: 'R' }],
      [{ color: 'G' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1281-a',
    territory: 'conrail',
    ruleNumber: 'CR1281-A',
    name: 'CAB SPEED',
    category: 'aspect',
    speedTier: 'Rule',
    indication:
      'Proceed in accordance with cab signal indication. Reduce speed to not exceeding 60 MPH if Cab Speed cab signal is displayed without a signal speed, or if cab signals are not operative.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'G', flashing: true }, { color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'vert-g', upperFlashing: true },
    ],
    matchPatterns: [[{ color: 'G', flashing: true }, { color: 'R' }, { color: 'R' }]],
  },
  {
    id: 'cr-1281-b',
    territory: 'conrail',
    ruleNumber: 'CR1281-B',
    name: 'APPROACH LIMITED',
    category: 'aspect',
    speedTier: 'Limited',
    indication: 'Proceed, approaching the next signal at Limited speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }, { color: 'R' }] },
      { kind: 'prr', upper: 'diag-y', lower: 'vert-g', lowerFlashing: true },
      { kind: 'prr', upper: 'diag-y', lower: 'vert-g', limitedMarker: true },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W', flashing: true } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G', flashing: true }] },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W', flashing: true }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'G', flashing: true }],
      [{ color: 'Y' }, { color: 'G', flashing: true }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1281-c',
    territory: 'conrail',
    ruleNumber: 'CR1281-C',
    name: 'LIMITED CLEAR',
    category: 'aspect',
    speedTier: 'Limited',
    indication: 'Proceed at Limited speed until entire train clears all switches, then proceed.',
    note: 'In CSS territory with fixed automatic block signals, trains not equipped with operative cab signals must approach the next signal at Limited speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G', flashing: true }, { color: 'R' }] },
      { kind: 'prr', upper: 'horiz-y', lower: 'vert-g', lowerFlashing: true },
      { kind: 'prr', upper: 'horiz-r', lower: 'vert-g', lowerFlashing: true },
      { kind: 'prr', upper: 'horiz-y', lower: 'vert-g', limitedMarker: true },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W', flashing: true } },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W' }, limitedMarker: true },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G', flashing: true }] },
      { kind: 'dwarf-color', lamps: [{ color: 'G', flashing: true }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W', flashing: true }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'R' }, { color: 'G', flashing: true }],
      [{ color: 'R' }, { color: 'G', flashing: true }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1282',
    territory: 'conrail',
    ruleNumber: 'CR1282',
    name: 'APPROACH MEDIUM',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Proceed approaching the next signal at Medium speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'G' }, { color: 'R' }] },
      { kind: 'prr', upper: 'diag-y', lower: 'vert-g' },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'G' }] },
      { kind: 'prr', upper: 'diag-y', dwarf: true },
      { kind: 'cpl', center: 'G', topMarker: { color: 'W' }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'G' }],
      [{ color: 'Y' }, { color: 'G' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1282-a',
    territory: 'conrail',
    ruleNumber: 'CR1282-A',
    name: 'ADVANCE APPROACH',
    category: 'aspect',
    speedTier: 'Limited',
    indication:
      'Proceed, prepared to stop at the second signal. Trains exceeding Limited speed must begin reduction to Limited speed as soon as locomotive passes the Advance Approach signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y', flashing: true }] },
      { kind: 'color-light', lamps: [{ color: 'Y', flashing: true }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'Y', flashing: true }, { color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'diag-y', upperFlashing: true },
    ],
    matchPatterns: [
      [{ color: 'Y', flashing: true }],
      [{ color: 'Y', flashing: true }, { color: 'R' }],
      [{ color: 'Y', flashing: true }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1283',
    territory: 'conrail',
    ruleNumber: 'CR1283',
    name: 'MEDIUM CLEAR',
    category: 'aspect',
    speedTier: 'Medium',
    indication: 'Proceed at Medium speed until entire train clears all switches, then proceed.',
    note: 'In CSS territory with fixed automatic block signals, trains not equipped with operative cab signals must approach the next signal at Medium speed.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'G' }, { color: 'R' }] },
      { kind: 'prr', upper: 'horiz-y', lower: 'vert-y' },
      { kind: 'prr', upper: 'horiz-r', lower: 'vert-y' },
      { kind: 'prr', upper: 'horiz-r', lower: 'vert-g' },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'R', flashing: true }] },
      { kind: 'prr', upper: 'vert-g', dwarf: true },
      { kind: 'cpl', center: 'G', bottomMarker: { color: 'W' }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'R' }, { color: 'G' }],
      [{ color: 'R' }, { color: 'G' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1283-a',
    territory: 'conrail',
    ruleNumber: 'CR1283-A',
    name: 'MEDIUM APPROACH MEDIUM',
    category: 'aspect',
    speedTier: 'Medium',
    indication:
      'Proceed at Medium speed until entire train clears all switches, then approach the next signal at Medium speed. Trains exceeding Medium speed must begin reduction to Medium speed as soon as the Medium Approach Medium signal is clearly visible.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'G' }] }],
    matchPatterns: [[{ color: 'R' }, { color: 'Y' }, { color: 'G' }]],
  },
  {
    id: 'cr-1284',
    territory: 'conrail',
    ruleNumber: 'CR1284',
    name: 'APPROACH SLOW',
    category: 'aspect',
    speedTier: 'Slow',
    indication:
      'Proceed approaching the next signal at Slow speed. Trains exceeding Medium speed must begin reduction to Medium speed as soon as the locomotive passes the Approach Slow signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'G' }] },
      { kind: 'prr', upper: 'diag-y', lower: 'dot-y' },
      { kind: 'cpl', center: 'G', sideMarker: { position: 'top-right', lamp: { color: 'Y' } } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'Y' }] },
      { kind: 'prr', upper: 'diag-y', dwarf: true },
      { kind: 'cpl', center: 'G', sideMarker: { position: 'top-right', lamp: { color: 'Y' } }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'Y' }, { color: 'Y' }],
      [{ color: 'Y' }, { color: 'R' }, { color: 'G' }],
    ],
  },
  {
    id: 'cr-1285',
    territory: 'conrail',
    ruleNumber: 'CR1285',
    name: 'APPROACH',
    category: 'aspect',
    speedTier: 'Medium',
    indication:
      'Proceed prepared to stop at the next signal. Trains exceeding Medium speed must begin reduction to Medium speed as soon as the locomotive passes the Approach signal.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'Y' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'diag-y' },
      { kind: 'cpl', center: 'Y', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'prr', upper: 'diag-y', dwarf: true },
      { kind: 'cpl', center: 'Y', topMarker: { color: 'W' }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'Y' }],
      [{ color: 'Y' }, { color: 'R' }],
      [{ color: 'Y' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1280-a',
    territory: 'conrail',
    ruleNumber: 'CR1280-A',
    name: 'CLEAR TO NEXT INTERLOCKING',
    category: 'aspect',
    speedTier: 'Rule',
    indication: 'Trains without operative cab signals must proceed on fixed signal indications not exceeding 59 MPH, approaching next home signal prepared to stop.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'G' }], plaque: 'C-circle' }],
  },
  {
    id: 'cr-1280-b',
    territory: 'conrail',
    ruleNumber: 'CR1280-B',
    name: 'APPROACH NORMAL',
    category: 'aspect',
    speedTier: 'Rule',
    indication: 'Trains without operative cab signals must proceed on fixed signal indications not exceeding 59 MPH.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'Y' }], plaque: 'N-circle' }],
  },
  {
    id: 'cr-1286',
    territory: 'conrail',
    ruleNumber: 'CR1286',
    name: 'MEDIUM APPROACH',
    category: 'aspect',
    speedTier: 'Medium',
    indication:
      'Proceed, prepared to stop at the next signal. Trains exceeding Medium speed must begin reduction to Medium speed as soon as the Medium Approach signal is clearly visible.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }, { color: 'R' }] },
      { kind: 'prr', upper: 'horiz-r', lower: 'diag-y', lowerFlashing: true },
      { kind: 'cpl', center: 'Y', bottomMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'R', flashing: true }] },
      { kind: 'prr', upper: 'diag-y', upperFlashing: true, dwarf: true },
      { kind: 'cpl', center: 'Y', dwarf: true },
    ],
    matchPatterns: [[{ color: 'R' }, { color: 'Y' }, { color: 'R' }]],
  },
  {
    id: 'cr-1287',
    territory: 'conrail',
    ruleNumber: 'CR1287',
    name: 'SLOW CLEAR',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Proceed at Slow speed until entire train clears all switches, then proceed.',
    note: 'In CSS territory with fixed automatic signals, trains not equipped with operative cab signals must approach the next signal at Medium speed once they have left CP limits.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'G' }] }],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'G' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'G' }, { color: 'R' }] },
      { kind: 'cpl', center: 'G', dwarf: true },
    ],
    matchPatterns: [[{ color: 'R' }, { color: 'R' }, { color: 'G' }]],
  },
  {
    id: 'cr-1288',
    territory: 'conrail',
    ruleNumber: 'CR1288',
    name: 'SLOW APPROACH',
    category: 'aspect',
    speedTier: 'Slow',
    indication: 'Proceed, prepared to stop at next signal. Slow speed applies until entire train clears switches, then Medium speed applies.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'Y', flashing: true }] },
      { kind: 'prr', upper: 'horiz-r', lower: 'diag-y' },
      { kind: 'cpl', center: 'Y' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'Y', flashing: true }] },
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'prr', upper: 'diag-y', dwarf: true },
      { kind: 'cpl', center: 'Y', dwarf: true },
    ],
    matchPatterns: [[{ color: 'R' }, { color: 'R' }, { color: 'Y', flashing: true }]],
  },
  {
    id: 'cr-1290',
    territory: 'conrail',
    ruleNumber: 'CR1290',
    name: 'RESTRICTING',
    category: 'aspect',
    speedTier: 'Restricted',
    indication:
      'Proceed at Restricted speed until the entire train has cleared all switches (if signal is CP signal) and the leading wheels have: a. Passed a more favorable fixed signal, or b. Entered non-signaled DCS territory.',
    note: 'In CSS territory, trains with operative cab signals must not increase speed until the train has run one train length or 500 feet (whichever distance is greater) past a location where a more favorable cab signal was received.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'Y' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'W' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'Y' }] },
      { kind: 'prr', upper: 'horiz-r', lower: 'diag-y' },
      { kind: 'cpl', center: 'W' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'W' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'W' }, { color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'Y' }, { color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'W' }] },
      { kind: 'prr', upper: 'diag-w', dwarf: true },
      { kind: 'cpl', center: 'W', dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'R' }, { color: 'W' }],
      [{ color: 'R' }, { color: 'Y' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'W' }],
    ],
  },
  {
    id: 'cr-1291',
    territory: 'conrail',
    ruleNumber: 'CR1291',
    name: 'RESTRICTED PROCEED',
    category: 'aspect',
    speedTier: 'Restricted',
    indication:
      'Proceed at Restricted speed until the entire train has cleared all switches (if signal is CP signal) and the leading wheels have: a. Passed a more favorable fixed signal, or b. Entered non-signaled DCS territory.',
    note: 'In CSS territory, trains with operative cab signals must not increase their speed until they have run one train length or 500 feet (whichever distance is greater) past a location where a more favorable cab signal was received. Where a G (grade plaque) or a R (restricting plaque) is displayed in addition to a number plate as part of these aspects, they will not change or affect the indication.',
    requires: 'Number plate required, as shown.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'D' }], numberPlate: true },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'prr', upper: 'horiz-r', numberPlate: true },
      { kind: 'cpl', center: 'R', topMarker: { color: 'W' } },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }], numberPlate: true },
      { kind: 'prr', upper: 'horiz-r', dwarf: true },
      { kind: 'cpl', center: 'R', topMarker: { color: 'W' }, dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'R' }, { color: 'R' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1292',
    territory: 'conrail',
    ruleNumber: 'CR1292',
    name: 'STOP',
    category: 'aspect',
    speedTier: 'Stop',
    indication: 'Stop. See Rule 504.27.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'D' }] },
      { kind: 'color-light', lamps: [{ color: 'R' }, { color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'horiz-r' },
      { kind: 'cpl', center: 'R' },
    ],
    dwarfVariants: [
      { kind: 'dwarf-color', lamps: [{ color: 'R' }] },
      { kind: 'dwarf-color', lamps: [{ color: 'R' }, { color: 'R' }] },
      { kind: 'prr', upper: 'horiz-r', dwarf: true },
      { kind: 'cpl', center: 'R', dwarf: true },
    ],
    matchPatterns: [
      [{ color: 'R' }],
      [{ color: 'R' }, { color: 'R' }],
      [{ color: 'R' }, { color: 'R' }, { color: 'R' }],
    ],
  },
  {
    id: 'cr-1293',
    territory: 'conrail',
    ruleNumber: 'CR1293',
    name: 'SWITCH CLOSED',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed.',
    requires: 'Requires "DS" plaque.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'G' }], plaque: 'DS' },
      { kind: 'prr', upper: 'vert-g', plaque: 'DS' },
    ],
  },
  {
    id: 'cr-1293-a',
    territory: 'conrail',
    ruleNumber: 'CR1293-A',
    name: 'SWITCH OPEN',
    category: 'aspect',
    speedTier: 'Rule',
    indication: 'Proceed, prepared to stop short of open switches.',
    requires: 'Requires "DS" plaque.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }], plaque: 'DS' },
      { kind: 'prr', upper: 'diag-y', plaque: 'DS' },
    ],
  },
  {
    id: 'cr-1293-b',
    territory: 'conrail',
    ruleNumber: 'CR1293-B',
    name: 'APPROACH CLEAR',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed.',
    note: 'Does not convey block or track information.',
    requires: 'Requires "A" plaque.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'G' }], plaque: 'A' }],
  },
  {
    id: 'cr-1293-c',
    territory: 'conrail',
    ruleNumber: 'CR1293-C',
    name: 'APPROACH RESTRICTING',
    category: 'aspect',
    speedTier: 'Medium',
    indication:
      'Proceed, prepared to stop at the next signal. Trains exceeding Medium speed must begin reduction to Medium speed as soon as the locomotive passes the Approach Restricting signal.',
    note: 'Does not convey block or track information.',
    requires: 'Requires "A" plaque.',
    primaryVariants: [
      { kind: 'color-light', lamps: [{ color: 'Y' }], plaque: 'A' },
      { kind: 'prr', upper: 'diag-y', lower: 'dot-y' },
    ],
  },
  {
    id: 'cr-1294',
    territory: 'conrail',
    ruleNumber: 'CR1294',
    name: 'CLEAR SLIDE DETECTOR',
    category: 'aspect',
    speedTier: 'Normal',
    indication: 'Proceed, slide detector not actuated.',
    requires: 'Requires "SP" plaque.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'G' }], plaque: 'SP' }],
  },
  {
    id: 'cr-1294-a',
    territory: 'conrail',
    ruleNumber: 'CR1294-A',
    name: 'SLIDE DETECTOR',
    category: 'aspect',
    speedTier: 'Rule',
    indication: 'Approach actuated slide detector prepared to stop short of obstruction.',
    requires: 'Requires "SP" plaque.',
    primaryVariants: [{ kind: 'color-light', lamps: [{ color: 'Y' }], plaque: 'SP' }],
  },
  {
    id: 'cr-1277-doll',
    territory: 'conrail',
    ruleNumber: 'CR1277 (DOLL)',
    name: 'DUMMY "DOLL" MASTS',
    category: 'marker',
    speedTier: 'Rule',
    indication:
      'Where a track intervenes between a signal and the track governed, a dummy ("doll") mast, marked by a blue light or reflector, will be placed to the field side of the signal.',
    primaryVariants: [{ kind: 'diagram', diagramType: 'conrail-doll' }],
  },
  {
    id: 'cr-1277-bracket',
    territory: 'conrail',
    ruleNumber: 'CR1277 (BRACKET)',
    name: 'ADJACENT / BRACKETTED SIGNALS',
    category: 'marker',
    speedTier: 'Rule',
    indication:
      'Where signals are located on a bracket post to display aspects for two tracks, the right hand signal governs the track to the right, and the left hand signal governs the track to the left. Signals on superstructures govern the track over which they are placed.',
    primaryVariants: [{ kind: 'diagram', diagramType: 'conrail-bracketed' }],
  },
  {
    id: 'cr-twc',
    territory: 'conrail',
    ruleNumber: 'TWC',
    name: 'TWC STATION SIGN',
    category: 'sign',
    speedTier: 'Rule',
    indication: 'Limit of Authority in TWC Territory when designated on Form EC-1. The presence (or absence) of yellow and red banner does not change the indication.',
    note: 'Location of TWC stations are indicated by (D) in Timetable Station page. TWC station signs may be mounted on a post or on a signal house.',
    primaryVariants: [{ kind: 'sign', signType: 'twc-station' }],
  },
];

export interface OpsGlossaryTerm {
  id: string;
  term: string;
  category: 'Radio & Dispatch' | 'Track Layout' | 'Signals & Markers' | 'Form EC-1';
  summary: string;
  example?: string;
}

export const OPS_GLOSSARY_TERMS: OpsGlossaryTerm[] = [
  {
    id: 'term-dispatch-contact',
    term: 'Contacting the Dispatcher',
    category: 'Radio & Dispatch',
    summary: 'To get ahold of the dispatcher(s) in Run8 CSX SE ops, call dispatch and wait for a dispatcher to move into the road channel before transmitting full details.',
    example: 'Dispatch, CSXT I032-17, over.',
  },
  {
    id: 'term-signal-callin',
    term: 'Calling In Signal Aspects',
    category: 'Radio & Dispatch',
    summary: 'Standard radio call-in specifies: Train Symbol, Signal Name, Control Point / Location, Direction & Track, and Lead Locomotive.',
    example: 'CSXT I032-17, Clear, North Nahunta, Northbound on the Main Track 1, with CSXT 7229, over.',
  },
  {
    id: 'term-single-track',
    term: 'Single Track Main Call-In',
    category: 'Track Layout',
    summary: 'On a singular track portion, omit track numbers and simply state that you are going Northbound or Southbound on the Main.',
    example: 'Northbound on the Main',
  },
  {
    id: 'term-double-track-north',
    term: 'Double Track — Heading North',
    category: 'Track Layout',
    summary: 'On double track portions heading North, Main Track 1 is on your LEFT and Main Track 2 is on your RIGHT.',
  },
  {
    id: 'term-double-track-south',
    term: 'Double Track — Heading South',
    category: 'Track Layout',
    summary: 'On double track portions heading South, Main Track 1 is on your RIGHT and Main Track 2 is on your LEFT.',
  },
  {
    id: 'term-yard-bulletin',
    term: 'Yard Departure Bulletin & Readback',
    category: 'Radio & Dispatch',
    summary:
      'Issued by dispatchers to local turns or yard switchers ready to leave a yard. Includes a 5-digit bulletin number, train callsign, engineer or conductor last name, UTC on-duty time, and main track limits (mileposts or locations). The engineer or conductor must repeat all instructions back to the dispatcher before proceeding.',
  },
  {
    id: 'term-ec1',
    term: 'CSX Form EC-1',
    category: 'Form EC-1',
    summary:
      'Official CSX authority and instruction form used for track occupancy (Lines 1A–1D), crossovers (2A–2B), out-of-service tracks (Line 3), speed restrictions (5A–5E), grade crossing malfunctions (6A–6B), defect detectors (Line 8), weather warnings (9A–9B), and releasing authority.',
  },
  {
    id: 'term-oos',
    term: 'O.O.S. (Out of Service)',
    category: 'Form EC-1',
    summary: 'Used on Form EC-1 Line 3 when one or more tracks between specified mileposts are out of service in charge of a designated employee.',
  },
  {
    id: 'term-dd',
    term: 'DD (Defect Detector)',
    category: 'Form EC-1',
    summary: 'Wayside defect detector referenced on Form EC-1 Line 8 when temporarily removed from service at a given milepost and track.',
  },
  {
    id: 'term-doll-arm',
    term: 'Doll Arm / Dummy Mast',
    category: 'Signals & Markers',
    summary: 'Indicates one or more tracks intervene between the signal mast and the track it governs. Blue lights or reflectors mark the doll arm on the field side.',
  },
  {
    id: 'term-app-marker',
    term: 'APP Marker',
    category: 'Signals & Markers',
    summary: 'A signal equipped with an "APP" marker gives information only about the next signal, not track conditions ahead. If dark, proceed prepared to stop at the next signal.',
  },
  {
    id: 'term-utc-time',
    term: 'UTC Time (Zulu)',
    category: 'Radio & Dispatch',
    summary: 'Coordinated Universal Time used in dispatcher yard-departure bulletins and Form EC-1 timestamps (24-hour HHMM / HH:MM format).',
  },
];
