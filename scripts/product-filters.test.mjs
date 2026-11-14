import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProductFilters, productFilterApiParams, productFilterQuery, productFacetMeta, filterRequestKey } from '../src/lib/utils/product-filters.js';

test('filter URLs round-trip punctuation, multiple selections and zero price', () => {
  const state = parseProductFilters(new URLSearchParams('brands=2,3&min_price=0&page=2'));
  state.attrs = { os: ['Android 14, ColorOS 14', 'OS | One: Edition; Plus / 5G'] };
  const roundTrip = parseProductFilters(new URLSearchParams(productFilterQuery(state)));
  assert.deepEqual(roundTrip, state);
  assert.deepEqual(productFilterApiParams(roundTrip).attr, { os: [...state.attrs.os].sort() });
  assert.equal(productFilterApiParams(roundTrip).min_price, 0);
});

test('legacy URLs work and fixed brand/category context survives filter clearing', () => {
  const state = parseProductFilters({ attrs: 'model:iPhone 13|iPhone 14', sort: 'newest', page: '-1' });
  assert.deepEqual(state.attrs.model, ['iPhone 13', 'iPhone 14']);
  assert.equal(state.sort, 'latest');
  assert.equal(state.page, 1);
  const params = productFilterApiParams(parseProductFilters(), { category_slug: 'phone' }, { context_brand_id: '3' });
  assert.equal(params.category_slug, 'phone');
  assert.equal(params.context_brand_id, '3');
  assert.equal(filterRequestKey({ limit: 12, offset: 1 }), filterRequestKey({ offset: 1, limit: 12 }));
});

test('zero-count and selected missing options remain represented', () => {
  const meta = productFacetMeta({ attributes: [{ key: 'model', label: 'Model', options: [{ value: 'A', count: 0 }, { value: 'B', count: 2 }] }] }, { attrs: { model: ['Removed'] } });
  assert.deepEqual(meta.attributes[0].options.map(option => [option.value, option.count]), [['A', 0], ['B', 2], ['Removed', 0]]);
});
