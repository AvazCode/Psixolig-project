import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_SCHEDULE,
  formatNearDay,
  formatTimeLeft,
  getFreeTimes,
  getSlots,
  getUpcomingDays,
  getWorkTimes,
  isWorkDay,
} from '../src/core/schedule.ts';

const MONDAY_NOON = new Date(2026, 11, 28, 12, 0);
const MONDAY = '2026-12-28';
const TUESDAY = '2026-12-29';
const SUNDAY = '2027-01-03';
const calendar = { id: 'doctor', schedule: DEFAULT_SCHEDULE };

function getStates(slots) {
  return Object.fromEntries(slots.map((slot) => [slot.time, slot.state]));
}

test('lunch is never offered', () => {
  assert.deepEqual(getWorkTimes(DEFAULT_SCHEDULE), [
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '14:00',
    '15:00',
    '16:00',
  ]);
});

test('passed times of today are left out', () => {
  const times = getSlots(calendar, MONDAY, [], MONDAY_NOON).map((slot) => slot.time);
  assert.deepEqual(times, ['14:00', '15:00', '16:00']);
});

test('days off have no times', () => {
  assert.equal(isWorkDay(DEFAULT_SCHEDULE, SUNDAY), false);
  assert.deepEqual(getSlots(calendar, SUNDAY, [], MONDAY_NOON), []);
});

test('closed times are busy and taken times belong to the patient', () => {
  const schedule = { ...DEFAULT_SCHEDULE, closed: { [TUESDAY]: ['09:00'] } };
  const taken = [{ id: 1, doctorId: 'other', day: TUESDAY, time: '10:00' }];
  const states = getStates(getSlots({ ...calendar, schedule }, TUESDAY, taken, MONDAY_NOON));
  assert.equal(states['09:00'], 'busy');
  assert.equal(states['10:00'], 'mine');
  assert.equal(states['11:00'], 'free');
});

test('invented visits stay the same and leave free times', () => {
  const demo = { ...calendar, isDemoBusy: true };
  const first = getSlots(demo, TUESDAY, [], MONDAY_NOON);
  assert.deepEqual(first, getSlots(demo, TUESDAY, [], MONDAY_NOON));
  const free = getFreeTimes(demo, [], MONDAY_NOON).length;
  assert.ok(free > 0 && free < getFreeTimes(calendar, [], MONDAY_NOON).length);
});

test('the first free time is the nearest one', () => {
  assert.deepEqual(getFreeTimes(calendar, [], MONDAY_NOON, 1), [{ day: MONDAY, time: '14:00' }]);
  const never = { ...calendar, schedule: { ...DEFAULT_SCHEDULE, workDays: [] } };
  assert.deepEqual(getFreeTimes(never, [], MONDAY_NOON), []);
});

test('two weeks are offered across the new year', () => {
  const days = getUpcomingDays(MONDAY_NOON);
  assert.equal(days.length, 14);
  assert.equal(days.at(-1), '2027-01-10');
});

test('dates and remaining time are readable', () => {
  assert.equal(formatNearDay(MONDAY, MONDAY_NOON), 'Bugun');
  assert.equal(formatNearDay(TUESDAY, MONDAY_NOON), 'Ertaga');
  assert.equal(formatNearDay(SUNDAY, MONDAY_NOON), 'Yak, 3-yan');
  assert.equal(formatTimeLeft(MONDAY, '12:45', MONDAY_NOON), '45 daqiqa qoldi');
  assert.equal(formatTimeLeft(TUESDAY, '10:00', MONDAY_NOON), '22 soat qoldi');
  assert.equal(formatTimeLeft(SUNDAY, '09:00', MONDAY_NOON), '5 kun qoldi');
});
