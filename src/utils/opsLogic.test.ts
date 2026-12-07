import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyEc1Form,
  createSampleEc1Form,
  filterSignalRules,
  formatEc1TextSummary,
  formatSignalCallIn,
  generateDispatcherBulletinScript,
  getSpeedTierSummary,
  getTrackSideForDirection,
  resolveThemePreference,
} from './opsLogic';
import { SIGNAL_RULES } from '../data/signals';

test('resolveThemePreference honors explicit saved choice and falls back to system preference', () => {
  assert.equal(resolveThemePreference('dark', false), 'dark');
  assert.equal(resolveThemePreference('light', true), 'light');
  assert.equal(resolveThemePreference(null, true), 'dark');
  assert.equal(resolveThemePreference(null, false), 'light');
  assert.equal(resolveThemePreference('invalid', true), 'dark');
});

test('getSpeedTierSummary returns clear MPH labels for every CSX speed tier', () => {
  assert.equal(getSpeedTierSummary('Limited').shortLabel, 'Limited · 45 MPH');
  assert.equal(getSpeedTierSummary('Medium').shortLabel, 'Medium · 30 MPH');
  assert.equal(getSpeedTierSummary('Slow').shortLabel, 'Slow · 15 MPH');
  assert.equal(getSpeedTierSummary('Restricted').shortLabel, 'Restricted · 15/20 MPH');
  assert.equal(getSpeedTierSummary('Stop').shortLabel, 'Stop · 0 MPH');
});

test('double track orientation flips cleanly between Northbound and Southbound', () => {
  const north = getTrackSideForDirection('Northbound');
  assert.equal(north.leftTrack, 'Main Track 1');
  assert.equal(north.rightTrack, 'Main Track 2');

  const south = getTrackSideForDirection('Southbound');
  assert.equal(south.leftTrack, 'Main Track 2');
  assert.equal(south.rightTrack, 'Main Track 1');
});

test('formatSignalCallIn produces exact CSX SE call-in syntax for double and single track', () => {
  const doubleTrackCall = formatSignalCallIn({
    trainSymbol: 'CSXT I032-17',
    signalName: 'Clear',
    location: 'North Nahunta',
    direction: 'Northbound',
    trackMode: 'main-1',
    leadLocomotive: 'CSXT 7229',
  });
  assert.equal(
    doubleTrackCall,
    'CSXT I032-17, Clear, North Nahunta, Northbound on the Main Track 1, with CSXT 7229, over.'
  );

  const singleTrackCall = formatSignalCallIn({
    trainSymbol: 'CSXT Q452-18',
    signalName: 'Approach Medium',
    location: 'South Folkston',
    direction: 'Southbound',
    trackMode: 'single-main',
    leadLocomotive: 'CSXT 3104',
  });
  assert.equal(
    singleTrackCall,
    'CSXT Q452-18, Approach Medium, South Folkston, Southbound on the Main, with CSXT 3104, over.'
  );
});

test('generateDispatcherBulletinScript supports milepost and location limits with readback', () => {
  const milepostScript = generateDispatcherBulletinScript({
    bulletinNumber: '48219',
    trainCallsign: 'L742-17',
    crewRole: 'engineer',
    crewLastName: 'Miller',
    utcTime: '14:30 UTC',
    directionMode: 'both directions',
    limitsMode: 'milepost',
    fromValue: '582.0',
    toValue: '594.5',
  });

  assert.equal(
    milepostScript.line1,
    'Got bulletin number 48219, to the L742-17, with engineer Miller on duty at 14:30 UTC.'
  );
  assert.equal(
    milepostScript.line2,
    'Operate on main track both directions, from milepost 582.0 to milepost 594.5, over.'
  );
  assert.match(milepostScript.crewReadback, /L742-17 copies bulletin number 48219/);

  const locationScript = generateDispatcherBulletinScript({
    bulletinNumber: '19304',
    trainCallsign: 'Y101-17',
    crewRole: 'conductor',
    crewLastName: 'Hayes',
    utcTime: '16:00 UTC',
    directionMode: 'one direction',
    limitsMode: 'location',
    fromValue: 'North Rice Yard',
    toValue: 'South Nahunta',
  });
  assert.equal(
    locationScript.line2,
    'Operate one direction, from North Rice Yard to South Nahunta on the main track, over.'
  );
});

test('filterSignalRules matches territory, search text, and lamp aspects accurately', () => {
  const cabSpeed = filterSignalRules(SIGNAL_RULES, {
    territory: 'conrail',
    category: 'all',
    query: 'Cab Speed',
  });
  assert.equal(cabSpeed.length, 1);
  assert.equal(cabSpeed[0].ruleNumber, 'CR1281-A');

  const approachLimitedByLamps = filterSignalRules(SIGNAL_RULES, {
    territory: 'standard',
    category: 'aspect',
    query: '',
    lampFilter: [{ color: 'Y' }, { color: 'G', flashing: true }],
  });
  assert.equal(approachLimitedByLamps.length, 1);
  assert.equal(approachLimitedByLamps[0].ruleNumber, '1281-B');

  const greenLampMatches = filterSignalRules(SIGNAL_RULES, {
    territory: 'conrail',
    category: 'aspect',
    query: '',
    lampFilter: [{ color: 'G' }],
  });
  assert.ok(greenLampMatches.some((r) => r.ruleNumber === 'CR1280-A'));
});

test('EC-1 sample and empty forms produce valid summaries', () => {
  const empty = createEmptyEc1Form();
  assert.equal(empty.reports.length, 4);
  const sample = createSampleEc1Form();
  sample.line9.heatWarning = true;
  sample.line9.effectTrksOn = 'ALL';
  sample.line9.effectSdOn = 'NAHUNTA';
  sample.line10.disprMessages = '104, 108';
  const summary = formatEc1TextSummary(sample);
  assert.match(summary, /48219/);
  assert.match(summary, /L742-07/);
  assert.match(summary, /1A: OPR ON MAIN 1/);
  assert.match(summary, /9A HEAT WARNING/);
  assert.match(summary, /10: DISPR MESSAGE\(S\) 104, 108/);
});
