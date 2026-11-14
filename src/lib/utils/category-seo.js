function getChildren(category) {
  return category?.childes || category?.children || [];
}

export function findCategoryBySlugPath(categories = [], levels = {}) {
  const slugs = [
    levels.category_slug,
    levels.sub_category_slug,
    levels.sub_sub_category_slug,
  ].filter(Boolean);

  if (!slugs.length) return null;

  let items = categories;
  let active = null;

  for (const slug of slugs) {
    const match = items.find((category) => category?.slug === slug);
    if (!match) return findCategoryBySlug(categories, slugs[slugs.length - 1]);

    active = match;
    items = getChildren(match);
  }

  return active;
}

function findCategoryBySlug(categories = [], slug) {
  if (!slug) return null;

  for (const category of categories) {
    if (category?.slug === slug) return category;

    const child = findCategoryBySlug(getChildren(category), slug);
    if (child) return child;
  }

  return null;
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
