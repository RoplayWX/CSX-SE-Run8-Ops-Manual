export type SymbolSeriesCode =
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'L'
  | 'M'
  | 'P'
  | 'R'
  | 'S'
  | 'U'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

export interface TrainSymbolEntry {
  id: string;
  symbol: string;
  series: SymbolSeriesCode;
  origin: string;
  destination: string;
  frequency: string;
  notes: string;
  subSeries?: string;
  railroad?: string;
  formerSymbol?: string;
  abolished?: boolean;
}

export interface SymbolSeriesMeta {
  code: SymbolSeriesCode;
  title: string;
  shortTitle: string;
  description: string;
  originLabel: string;
  destinationLabel: string;
  hasRailroad?: boolean;
  hasFormerSymbol?: boolean;
  excludedNote?: string;
}

export const SYMBOL_SERIES_META: SymbolSeriesMeta[] = [
  {
    code: 'B',
    title: 'B Series · Bulk Commodities',
    shortTitle: 'Bulk',
    description: 'Majority are former K/W trains (crude oil, phosphate, potash, ethanol, coke, iron ore, rock & sand).',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'C',
    title: 'C Series · Loaded Unit Coal',
    shortTitle: 'Coal Loads',
    description: 'Loaded unit coal trains (Former N and T Series).',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'D',
    title: 'D Series · Dog Catchers / Deadheads',
    shortTitle: 'Dog Catchers',
    description: 'Recrews of road trains or locals.',
    originLabel: 'Based In',
    destinationLabel: 'Works as far as',
    hasFormerSymbol: true,
  },
  {
    code: 'E',
    title: 'E Series · Empty Unit Coal',
    shortTitle: 'Coal Empties',
    description: 'Empty unit coal trains (Includes former U Series).',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'F',
    title: 'F Series · Foreign Line (CSX Trackage)',
    shortTitle: 'Foreign (F)',
    description: 'As of April 2023, the F series is in addition to the Z series, and has not replaced it.',
    originLabel: 'Origin',
    destinationLabel: 'Turn Point / Destination',
    hasRailroad: true,
  },
  {
    code: 'G',
    title: 'G Series · Unit Grain Trains',
    shortTitle: 'Grain',
    description: 'Unit grain trains carry G-symbols both loaded and empty.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'H',
    title: 'H Series · Manned Helpers',
    shortTitle: 'Helpers',
    description: 'Manned helper and pusher assignments.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'I',
    title: 'I Series · Priority / Intermodal',
    shortTitle: 'Intermodal',
    description: 'Priority intermodal trains split into 000 I-series and 100 I-series schedules.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'L',
    title: 'L Series · Locals',
    shortTitle: 'Locals',
    description: 'All locals have an extra U-series (Utility) counterpart for off-day runs or extra runs.',
    originLabel: 'Based In',
    destinationLabel: 'Works as far as',
    hasFormerSymbol: true,
  },
  {
    code: 'M',
    title: 'M Series · Manifest & Automotive',
    shortTitle: 'Manifest',
    description: 'Scheduled automotive (200s) and general manifest freights (300–700 series).',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
    hasFormerSymbol: true,
  },
  {
    code: 'P',
    title: 'P Series · Amtrak & Passenger',
    shortTitle: 'Passenger',
    description: 'Amtrak passenger services and Office Car Special movements on CSX trackage.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'R',
    title: 'R Series · Coal Shifters & Mine Runs',
    shortTitle: 'Shifters',
    description: 'Mine runners/shuttles. Includes some rock and grain turns as well.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
    hasFormerSymbol: true,
  },
  {
    code: 'S',
    title: 'S Series · Special Moves',
    shortTitle: 'Special',
    description: 'Former W series trains (military, windmill, GE turbine, dimensional moves).',
    originLabel: 'Based In',
    destinationLabel: 'Works as far as',
  },
  {
    code: 'U',
    title: 'U Series · Utility Local Recrews',
    shortTitle: 'Utility',
    description: 'Distinct or separate U-series counterparts of L-series jobs.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
    excludedNote: "Doesn't Exist: U029, U039, U048, U162, U163",
  },
  {
    code: 'W',
    title: 'W Series · Work Trains',
    shortTitle: 'Work Trains',
    description: 'Geometry, rail, ballast, inspection, and Maintenance of Way trains.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'X',
    title: 'X Series · Extra Movements',
    shortTitle: 'Extras',
    description: 'Every manifest or intermodal train can run as an extra with an X prefix instead of I or M. Listed are dedicated extra symbols.',
    originLabel: 'Origin',
    destinationLabel: 'Destination',
  },
  {
    code: 'Y',
    title: 'Y Series · Yard Jobs & Transfers',
    shortTitle: 'Yard Jobs',
    description: 'Y1xx - 1st Shift · Y2xx - 2nd Shift · Y3xx - 3rd Shift · Y4xx - Extra Shift',
    originLabel: 'Based In',
    destinationLabel: 'Works To',
  },
  {
    code: 'Z',
    title: 'Z Series · Foreign Line (CSX Trackage)',
    shortTitle: 'Foreign (Z)',
    description: 'Foreign line trains operating on CSX trackage (interchange transfers & trackage rights).',
    originLabel: 'Origin',
    destinationLabel: 'Turn Point / Destination',
    hasRailroad: true,
  },
];

export const SYMBOL_SERIES_MAP: Record<SymbolSeriesCode, SymbolSeriesMeta> = Object.fromEntries(
  SYMBOL_SERIES_META.map((m) => [m.code, m])
) as Record<SymbolSeriesCode, SymbolSeriesMeta>;
