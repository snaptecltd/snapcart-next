// app/[...slug]/CategoryPageContent.js
"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import FilterSidebar from "@/components/shop/filters/FilterSidebar";
import ProductGrid from "@/components/shop/products/ProductGrid";
import PaginationBar from "@/components/shop/products/PaginationBar";
import { filterProducts } from "@/lib/api/global.service";
import { getCategoryMetaDescription, sanitizeCategoryHtml } from "@/lib/utils/category-seo";
import { cleanObject, parseCSV, toCSV } from "@/lib/utils/qs";

function buildFilterStateFromUrl(searchParams) {
  return {
    q: searchParams.get("q") || "",
    min_price: searchParams.get("min_price") ? Number(searchParams.get("min_price")) : "",
    max_price: searchParams.get("max_price") ? Number(searchParams.get("max_price")) : "",
    brands: parseCSV(searchParams.get("brands")),
    colors: parseCSV(searchParams.get("colors")),
    attrs: (() => {
      const raw = searchParams.get("attrs");
      if (!raw) return {};
      const out = {};
      raw.split(";").forEach((pair) => {
        const [k, vals] = pair.split(":");
        if (!k) return;
        out[k] = (vals || "").split("|").filter(Boolean);
      });
      return out;
    })(),
    page: Number(searchParams.get("page") || 1),
    limit: Number(searchParams.get("limit") || 12),
    sort: searchParams.get("sort") || "",
    product_type: searchParams.get("product_type") || "",
    offer_type: searchParams.get("offer_type") || "",
  };
}

function attrsToQuery(attrsObj) {
  const parts = [];
  Object.entries(attrsObj || {}).forEach(([k, vals]) => {
    if (!vals?.length) return;
    parts.push(`${k}:${vals.join("|")}`);
  });
  return parts.join(";");
}

const EMPTY_FILTERS = {};

export default function CategoryPageContent({
  initialData,
  initialFilters,
  levels: initialLevels,
  fixedFilters = EMPTY_FILTERS,
  selectedCategory,
}) {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const levels = useMemo(() => {
    if (initialLevels) return initialLevels;
    const slug = params?.slug || [];

    return {
      category_slug: slug[0] || null,
      sub_category_slug: slug[1] || null,
      sub_sub_category_slug: slug[2] || null,
    };
  }, [initialLevels, params]);

  // Initialize ALL state with server data immediately - NO loading state
  const ui = useMemo(() => buildFilterStateFromUrl(searchParams), [searchParams]);
  const [products, setProducts] = useState(() => initialData?.products || []);
  const [total, setTotal] = useState(() => Number(initialData?.total_size || 0));
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const hasLoadedClientFilters = useRef(false);
  
  // Transform facets into meta structure immediately
  const [meta, setMeta] = useState(() => {
    if (initialData?.facets) {
      return {
        brands: (initialData.facets.brands || []).map(b => ({
          value: String(b.id),
          label: b.name,
          count: b.count,
          image: b.image?.path
        })),
        colors: [],
        attributes: (initialData.facets.attributes || [])
          .filter(attr => Array.isArray(attr.options) && attr.options.some(opt => opt.count > 0))
          .map(attr => ({
            key: attr.key,
            title: attr.label,
            options: (attr.options || []).filter(opt => opt.count > 0).map(opt => ({
              value: opt.value,
              label: opt.value,
              count: opt.count
            }))
          })),
        categories: initialData.facets.categories || [],
        price: initialData.facets.price || { min: 0, max: 0 }
      };
    }
    return {
      brands: [],
      colors: [],
      attributes: [],
      categories: [],
      price: { min: 0, max: 0 }
    };
  });

  const apiFilters = useMemo(() => {
    const attr = {};
    Object.entries(ui.attrs || {}).forEach(([k, vals]) => {
      if (vals?.length) attr[k] = vals.join(",");
    });
    return cleanObject({
      keyword: ui.q || "",
      min_price: ui.min_price,
      max_price: ui.max_price,
      brand_ids: toCSV(ui.brands),
      colors: toCSV(ui.colors),
      attr,
      offset: ui.page,
      limit: ui.limit,
      sort: ui.sort,
      product_type: ui.product_type,
      offer_type: ui.offer_type,
      category_slug: levels.category_slug,
      sub_category_slug: levels.sub_category_slug,
      sub_sub_category_slug: levels.sub_sub_category_slug,
      ...fixedFilters,
    });
  }, [ui, levels, fixedFilters]);

  // Fetch data in background when filters change
  useEffect(() => {
    // Skip initial load since we have initialData
    const isInitialLoad = initialFilters && 
      JSON.stringify(apiFilters) === JSON.stringify(initialFilters);
    
    if (!hasLoadedClientFilters.current) {
      hasLoadedClientFilters.current = true;
      if (isInitialLoad) return;
    }

    if (!isInitialLoad) {
      const loadData = async () => {
        try {
          const data = await filterProducts(apiFilters);
          setProducts(data?.products || []);
          setTotal(Number(data?.total_size || 0));
          
          // Transform facets into meta structure
          if (data?.facets) {
            const transformedMeta = {
              brands: (data.facets.brands || []).map(b => ({
                value: String(b.id),
                label: b.name,
                count: b.count,
                image: b.image?.path
              })),
              colors: [],
              attributes: (data.facets.attributes || [])
                .filter(attr => Array.isArray(attr.options) && attr.options.some(opt => opt.count > 0))
                .map(attr => ({
                  key: attr.key,
                  title: attr.label,
                  options: (attr.options || []).filter(opt => opt.count > 0).map(opt => ({
                    value: opt.value,
                    label: opt.value,
                    count: opt.count
                  }))
                })),
              categories: data.facets.categories || [],
              price: data.facets.price || { min: 0, max: 0 }
            };
            setMeta(transformedMeta);
          }
        } catch (error) {
          console.error('Failed to load products:', error);
        }
      };
      
      loadData();
    }
  }, [apiFilters, initialFilters]);

  const pushUrl = useCallback((next) => {
    const q = new URLSearchParams();

    if (next.q) q.set("q", next.q);
    if (next.min_price) q.set("min_price", String(next.min_price));
    if (next.max_price) q.set("max_price", String(next.max_price));
    if (next.brands?.length) q.set("brands", toCSV(next.brands));
    if (next.colors?.length) q.set("colors", toCSV(next.colors));
    if (next.product_type) q.set("product_type", next.product_type);
    if (next.offer_type) q.set("offer_type", next.offer_type);

    const attrsStr = attrsToQuery(next.attrs);
    if (attrsStr) q.set("attrs", attrsStr);

    if (next.sort) q.set("sort", next.sort);
    if (next.page && next.page !== 1) q.set("page", String(next.page));
    if (next.limit && next.limit !== 12) q.set("limit", String(next.limit));

    const qs = q.toString();
    router.push(qs ? `?${qs}` : window.location.pathname);
  }, [router]);

  const onSetPrice = useCallback(({ min_price, max_price }) => {
    pushUrl({ ...ui, min_price, max_price, page: 1 });
  }, [ui, pushUrl]);

  const onToggleBrand = useCallback((id) => {
    const brands = ui.brands.includes(id)
      ? ui.brands.filter((x) => x !== id)
      : [...ui.brands, id];
    pushUrl({ ...ui, brands, page: 1 });
  }, [ui, pushUrl]);

  const onToggleColor = useCallback((c) => {
    const colors = ui.colors.includes(c)
      ? ui.colors.filter((x) => x !== c)
      : [...ui.colors, c];
    pushUrl({ ...ui, colors, page: 1 });
  }, [ui, pushUrl]);

  const onToggleAttr = useCallback((key, val) => {
    const cur = ui.attrs?.[key] || [];
    const nextVals = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val];
    const nextAttrs = { ...(ui.attrs || {}) };
    if (nextVals.length) nextAttrs[key] = nextVals;
    else delete nextAttrs[key];
    pushUrl({ ...ui, attrs: nextAttrs, page: 1 });
  }, [ui, pushUrl]);

  const onReset = useCallback(() => {
    pushUrl({
      q: ui.q || "",
      min_price: "",
      max_price: "",
      brands: [],
      colors: [],
      attrs: {},
      sort: "",
      page: 1,
      limit: 12,
    });
  }, [ui, pushUrl]);

  const onRemoveChip = useCallback((chip) => {
    if (chip.type === "price") return onSetPrice({ min_price: "", max_price: "" });
    if (chip.type === "brand") return onToggleBrand(chip.value);
    if (chip.type === "color") return onToggleColor(chip.value);
    if (chip.type === "attr") return onToggleAttr(chip.key, chip.value);
  }, [onSetPrice, onToggleBrand, onToggleColor, onToggleAttr]);

  const totalPages = Math.max(1, Math.ceil(total / ui.limit));
  const categoryDescriptionHtml = useMemo(() => {
    return sanitizeCategoryHtml(getCategoryMetaDescription(selectedCategory));
  }, [selectedCategory]);

  // Render immediately with server data - NO loading check
  return (
    <div className="container py-4" suppressHydrationWarning>
      <div className="row g-3">
        {/* Left Sidebar (Desktop/LG+) */}
        <div className="col-12 col-lg-3 d-none d-lg-block">
          <FilterSidebar
            meta={meta}
            state={ui}
            onSetPrice={onSetPrice}
            onToggleBrand={onToggleBrand}
            onToggleColor={onToggleColor}
            onToggleAttr={onToggleAttr}
            onReset={onReset}
            onRemoveChip={onRemoveChip}
            onToggleCategory={(slug) => pushUrl({ ...ui, category: slug, page: 1 })}
            onToggleSub={(slug) => pushUrl({ ...ui, sub_category: slug, page: 1 })}
            onToggleSubSub={(slug) => pushUrl({ ...ui, sub_sub_category: slug, page: 1 })}
          />
        </div>

        {/* Main Content */}
        <div className="col-12 col-lg-9">
          <div className="d-md-none d-flex flex-column mb-3">
            <div className="fw-bold" style={{ fontSize: 18 }}>
              Products
            </div>
            <div className="text-muted small">
              Found: {total}
            </div>
          </div>
          
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div className="d-none d-md-flex flex-column">
              <div className="fw-bold" style={{ fontSize: 18 }}>
                Products
              </div>
              <div className="text-muted small">
                Found: {total}
              </div>
            </div>

            {/* Sort */}
            <select
              className="form-select"
              style={{ maxWidth: 260 }}
              value={ui.sort}
              onChange={(e) => pushUrl({ ...ui, sort: e.target.value, page: 1 })}
            >
              <option value="">Sort: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>

            {/* Filter Button (Mobile only) */}
            <button
              className="btn btn-dark d-md-none d-flex align-items-center gap-2"
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              style={{ minWidth: 90 }}
            >
              <i className="fas fa-filter"></i>
              Filter
            </button>
          </div>

          {/* Grid - Products always show, no loading state */}
          {products.length ? (
            <>
              <ProductGrid products={products} />
              <PaginationBar
                page={ui.page}
                totalPages={totalPages}
                onPage={(p) => pushUrl({ ...ui, page: p })}
              />
            </>
          ) : (
            <div className="bg-white border rounded-4 p-5 text-center text-muted">
              No products found.
            </div>
          )}
        </div>
      </div>

      {categoryDescriptionHtml && (
        <section
          className="category-seo-content mt-4 pt-4 border-top"
          aria-label={`${selectedCategory?.name || "Category"} description`}
        >
          <div
            className="category-seo-content__body"
            dangerouslySetInnerHTML={{ __html: categoryDescriptionHtml }}
          />
        </section>
      )}

      {/* Mobile Filter Sidebar */}
      {mobileFilterOpen && (
        <div className="d-lg-none">
          <div
            className="mobile-filter-overlay"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.35)",
              zIndex: 1200,
              transition: "background 0.2s",
            }}
            onClick={() => setMobileFilterOpen(false)}
          />
          <div
            className="mobile-filter-sidebar"
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              width: "90vw",
              maxWidth: 340,
              height: "100vh",
              background: "#fff",
              zIndex: 1201,
              boxShadow: "-2px 0 16px rgba(0,0,0,0.08)",
              overflowY: "auto",
              transition: "right 0.2s",
              padding: 0,
            }}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom px-3 py-2">
              <div className="fw-bold">Filter</div>
              <button
                className="btn btn-link text-dark fs-4 p-0"
                style={{ lineHeight: 1 }}
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-3">
              <FilterSidebar
                meta={meta}
                state={ui}
                onSetPrice={onSetPrice}
                onToggleBrand={onToggleBrand}
                onToggleColor={onToggleColor}
                onToggleAttr={onToggleAttr}
                onReset={onReset}
                onRemoveChip={onRemoveChip}
                onToggleCategory={(slug) => pushUrl({ ...ui, category: slug, page: 1 })}
                onToggleSub={(slug) => pushUrl({ ...ui, sub_category: slug, page: 1 })}
                onToggleSubSub={(slug) => pushUrl({ ...ui, sub_sub_category: slug, page: 1 })}
              />
            </div>
          </div>
          <style jsx>{`
            .mobile-filter-overlay {
              animation: fadeInBg 0.2s;
            }
            .mobile-filter-sidebar {
              animation: slideInRight 0.2s;
            }
            @keyframes fadeInBg {
              from { background: rgba(0,0,0,0); }
              to { background: rgba(0,0,0,0.35); }
            }
            @keyframes slideInRight {
              from { right: -100vw; }
              to { right: 0; }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
