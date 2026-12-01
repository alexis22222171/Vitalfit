import test from 'node:test';
import assert from 'node:assert/strict';
import { REQUIRED_MODEL_ASSETS, validateAssetInventory, validateEmbeddingMetadata } from './model-assets.js';

test('inventory reports missing files and readiness', () => {
  assert.equal(validateAssetInventory(REQUIRED_MODEL_ASSETS).ready, true);
  assert.ok(REQUIRED_MODEL_ASSETS.includes('data/nutrition-db.json'));
  const partial = validateAssetInventory(REQUIRED_MODEL_ASSETS.slice(0, 3));
  assert.equal(partial.ready, false);
  assert.equal(partial.missing.length, 4);
});

test('embedding metadata validates count, dimensions and binary length', () => {
  const vocab = [{ id: 'a' }, { id: 'b' }];
  assert.deepEqual(validateEmbeddingMetadata(vocab, { count: 2, dim: 3 }, 24), { valid: true, reason: null });
  assert.equal(validateEmbeddingMetadata(vocab, { count: 3, dim: 3 }, 36).valid, false);
  assert.equal(validateEmbeddingMetadata(vocab, { count: 2, dim: 3 }, 12).valid, false);
  assert.equal(validateEmbeddingMetadata([], { count: 0, dim: 3 }, 0).valid, false);
});

import { validateSwinConfig, validateVocabulary } from './model-assets.js';

test('Swin config must contain 101 consecutively indexed labels', () => {
  const config = { id2label: Object.fromEntries(Array.from({length:101},(_,i)=>[String(i), 'label-'+i])) };
  assert.equal(validateSwinConfig(config).valid,true);
  delete config.id2label['10'];
  assert.equal(validateSwinConfig(config).valid,false);
});


test('vocabulary requires unique ids and complete entries', () => {
  const valid = [{ id: 'salmon', name: 'Salmon', f101: 0, nonFood: false }, { id: 'not-food', name: 'Not food', f101: null, nonFood: true }];
  assert.equal(validateVocabulary(valid).valid, true);
  assert.equal(validateVocabulary([{ ...valid[0] }, { ...valid[0] }]).valid, false);
  assert.equal(validateVocabulary([{ id: 'x', name: '', f101: null, nonFood: false }]).valid, false);
  assert.equal(validateVocabulary([{ id: 'x', name: 'X', f101: 101, nonFood: false }]).valid, false);
});
