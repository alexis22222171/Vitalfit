import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeFoodResult, validateFoodResult } from './inference-contract.js';

const sample = { label: 'Poulet', grams: 125, confidence: 0.91, kcal: 206, protein: 38.75, carbs: 0, fat: 4.5, fiber: 0 };

test('accepts a complete food result with editable grams and macros', () => {
  assert.equal(validateFoodResult(sample), true);
  assert.deepEqual(normalizeFoodResult(sample), { ...sample, source: 'local-model' });
});

test('rejects missing labels, invalid grams and invalid confidence', () => {
  assert.equal(validateFoodResult({ ...sample, label: '  ' }), false);
  assert.equal(validateFoodResult({ ...sample, grams: -1 }), false);
  assert.equal(validateFoodResult({ ...sample, grams: 2001 }), false);
  assert.equal(validateFoodResult({ ...sample, confidence: 1.1 }), false);
  assert.equal(normalizeFoodResult({ ...sample, kcal: Number.NaN }), null);
});

test('rounds grams and trims labels without changing nutrient totals', () => {
  const result = normalizeFoodResult({ ...sample, label: ' Riz ', grams: 99.6 });
  assert.equal(result.label, 'Riz');
  assert.equal(result.grams, 100);
  assert.equal(result.kcal, sample.kcal);
});
