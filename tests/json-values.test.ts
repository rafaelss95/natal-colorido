import { expect, test } from 'vitest';
import { isRecord, jsonValue, numberAt, textAt, textRecord } from '#source/json-values';

const SAVED_NUMBER = 3;

test('a record is a plain object and nothing else', () => {
  expect(isRecord({})).toBe(true);
  expect(isRecord([])).toBe(false);
  expect(isRecord(null)).toBe(false);
  expect(isRecord('text')).toBe(false);
});

test('broken JSON reads as null', () => {
  expect(jsonValue('{"saved":true}')).toStrictEqual({ saved: true });
  expect(jsonValue('{')).toBeNull();
});

test('a value is read along its keys, and a missing or other kind of value reads as null', () => {
  const saved = { order: { count: SAVED_NUMBER, name: 'saved' } };
  expect(numberAt(saved, ['order', 'count'])).toBe(SAVED_NUMBER);
  expect(numberAt(saved, ['order', 'name'])).toBeNull();
  expect(textAt(saved, ['order', 'name'])).toBe('saved');
  expect(textAt(saved, ['missing', 'name'])).toBeNull();
});

test('a text record keeps only the text values', () => {
  expect(textRecord({ name: 'text', size: SAVED_NUMBER })).toStrictEqual({ name: 'text' });
  expect(textRecord([])).toStrictEqual({});
});
