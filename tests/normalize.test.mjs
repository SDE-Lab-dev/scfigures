import assert from 'node:assert/strict';
import test from 'node:test';
import { normalize } from '../src/lib/normalize.mjs';

test('ignores differences in width, case and dashes', () => {
  assert.equal(normalize('ＵＭＡＰ  Cell–cell'), 'umap cell-cell');
  assert.equal(normalize('ｇｓｅ149689'), 'gse149689');
});
