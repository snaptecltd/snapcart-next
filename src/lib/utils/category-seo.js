function getChildren(category) {
  return category?.childes || category?.children || [];
}

export function findCategoryBySlugPath(categories = [], levels = {}) {
  const slugs = [
    levels.category_slug,
    levels.sub_category_slug,
    levels.sub_sub_category_slug,
  ].filter(Boolean);

  if (!slugs.length || slugs.length > 3) return null;

  let items = categories;
  let active = null;

  for (const slug of slugs) {
    const match = items.find((category) => category?.slug === slug);
    if (!match) return null;

    active = match;
    items = getChildren(match);
  }

  return active;
}

// Old sitemap URLs contained only a leaf slug (or ID). Resolve those to
// their full hierarchy, but never guess when the key is ambiguous.
export function resolveLegacyCategoryPath(categories = [], segments = []) {
  const matches = [];
  function visit(items, parents = []) {
    for (const category of items) {
      const chain = [...parents, category];
      const slugs = chain.map(item => item.slug);
      if (slugs.every(Boolean) && slugs.length <= 3) {
        const exact = segments.length === slugs.length && segments.every((slug, i) => slug === slugs[i]);
        const leaf = segments.length === 1 && (segments[0] === category.slug || segments[0] === String(category.id));
        if (exact || leaf) matches.push('/' + slugs.map(encodeURIComponent).join('/'));
      }
      visit(getChildren(category), chain);
    }
  }
  visit(categories);
  return matches.length === 1 ? matches[0] : null;
}

export function withSearchParams(path, params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item != null) query.append(key, String(item));
    }
  }
  return query.size ? `${path}?${query}` : path;
}

export function getCategoryDescription(category) {
  return category?.description || "";
}

export function getCategoryMetaDescription(category) {
  return (
    category?.meta_description ||
    category?.metaDescription ||
    ""
  );
}

export function stripHtml(value = "") {
  return String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function getCategorySeoSummary(category) {
  const value = getCategoryMetaDescription(category) || getCategoryDescription(category);
  return stripHtml(value).slice(0, 160);
}

export function sanitizeCategoryHtml(value = "") {
  return String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, "")
    .replace(/\s+(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, "")
    .trim();
}
