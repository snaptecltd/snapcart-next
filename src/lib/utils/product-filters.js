import { cleanObject, parseCSV, toCSV } from './qs.js';

export function parseProductFilters(params = {}) {
  const get = key => typeof params.get === 'function' ? params.get(key) : params[key];
  const text = key => String(get(key) || '');
  const price = key => text(key) !== '' && Number.isFinite(Number(get(key))) && Number(get(key)) >= 0 ? Number(get(key)) : '';
  const attrs = {};
  const decode = value => { try { return decodeURIComponent(value); } catch { return value; } };
  text('attrs').split(';').forEach(pair => {
    const colon = pair.indexOf(':');
    if (colon < 1) return;
    const key = decode(pair.slice(0, colon));
    const values = pair.slice(colon + 1).split('|').filter(Boolean).map(decode);
    if (values.length) attrs[key] = values;
  });
  return {
    q: text('q'), min_price: price('min_price'), max_price: price('max_price'),
    brands: parseCSV(text('brands')), colors: parseCSV(text('colors')), attrs,
    page: Math.max(1, Math.floor(Number(get('page')) || 1)),
    limit: Math.min(100, Math.max(1, Math.floor(Number(get('limit')) || 12))),
    sort: ['price_asc', 'price_desc', 'latest', 'newest'].includes(text('sort')) ? text('sort').replace('newest', 'latest') : '',
    product_type: text('product_type'), offer_type: text('offer_type'),
  };
}

export function productFilterApiParams(state, levels = {}, fixed = {}) {
  const attr = {};
  Object.keys(state.attrs || {}).sort().forEach(key => {
    if (state.attrs[key]?.length) attr[key] = [...state.attrs[key]].sort();
  });
  return cleanObject({
    keyword: state.q, min_price: state.min_price, max_price: state.max_price,
    brand_ids: toCSV([...(state.brands || [])].sort()), colors: toCSV([...(state.colors || [])].sort()),
    ...(Object.keys(attr).length ? { attr } : {}), offset: state.page, limit: state.limit,
    sort: state.sort, product_type: state.product_type, offer_type: state.offer_type,
    ...levels, ...fixed,
  });
}

export function productFilterQuery(state) {
  const query = new URLSearchParams();
  for (const key of ['q', 'min_price', 'max_price', 'sort', 'product_type', 'offer_type']) {
    if (state[key] !== '' && state[key] !== null && state[key] !== undefined) query.set(key, String(state[key]));
  }
  for (const key of ['brands', 'colors']) {
    if (state[key]?.length) query.set(key, toCSV(state[key]));
  }
  const attrs = Object.entries(state.attrs || {}).filter(([,values]) => values?.length).map(([key,values]) => `${encodeURIComponent(key)}:${values.map(value => encodeURIComponent(value)).join('|')}`).join(';');
  if (attrs) query.set('attrs', attrs);
  if (state.page > 1) query.set('page', String(state.page));
  if (state.limit !== 12) query.set('limit', String(state.limit));
  return query.toString();
}

export function filterRequestKey(params) {
  return JSON.stringify(Object.fromEntries(Object.entries(params || {}).filter(([, value]) => value !== '' && value !== null && value !== undefined).sort(([a], [b]) => a.localeCompare(b))));
}

export function productFacetMeta(facets = {}, selected = {}) {
  const brands = (facets.brands || []).map(item => ({ value: String(item.id), label: item.name, count: Number(item.count), image: item.image?.path }));
  const attributes = (facets.attributes || []).map(group => ({
    key: group.key, title: group.label,
    options: (group.options || []).map(option => ({ value: String(option.value), label: String(option.value), count: Number(option.count) })),
  }));
  for (const [key, values] of Object.entries(selected.attrs || {})) {
    let group = attributes.find(item => item.key === key);
    if (!group) { group = { key, title: key, options: [] }; attributes.push(group); }
    values.forEach(value => { if (!group.options.some(option => option.value === value)) group.options.push({ value, label: value, count: 0 }); });
  }
  (selected.brands || []).forEach(value => { if (!brands.some(item => item.value === value)) brands.push({ value, label: value, count: 0 }); });
  return { brands, attributes, colors: facets.colors || [], price: facets.price || { min: 0, max: 0 } };
}
