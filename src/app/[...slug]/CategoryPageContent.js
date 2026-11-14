// app/[...slug]/CategoryPageContent.js
"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import FilterSidebar from "@/components/shop/filters/FilterSidebar";
import ProductGrid from "@/components/shop/products/ProductGrid";
import PaginationBar from "@/components/shop/products/PaginationBar";
import { filterProducts } from "@/lib/api/global.service";
import { getCategoryDescription, sanitizeCategoryHtml } from "@/lib/utils/category-seo";
import { parseProductFilters, productFilterApiParams, productFilterQuery, filterRequestKey, productFacetMeta } from "@/lib/utils/product-filters";

const EMPTY_FILTERS = {};

export default function CategoryPageContent({
  initialData,
  initialFilters,
  levels: initialLevels,
  fixedFilters = EMPTY_FILTERS,
  selectedCategory,
}) {
  const params = useParams();
  const drawerRef = useRef(null);
  const filterButtonRef = useRef(null);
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

  const ui = useMemo(() => parseProductFilters(searchParams), [searchParams]);
  const apiFilters = useMemo(() => productFilterApiParams(ui, levels, fixedFilters), [ui, levels, fixedFilters]);
  const requestKey = filterRequestKey(apiFilters);
  const initialKey = filterRequestKey(initialFilters);
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const isInitial = requestKey === initialKey && retry === 0;
  const isCurrentResult = result?.key === requestKey && result?.retry === retry;
  const data = isInitial ? initialData : result?.data || initialData;
  const products = data?.products || [];
  const total = Number(data?.total_size || 0);
  const loading = !isInitial && !isCurrentResult;
  const error = !isInitial && isCurrentResult ? result?.error : null;
  const meta = useMemo(() => productFacetMeta(data?.facets, ui), [data, ui]);

  useEffect(() => {
    if (isInitial) return;
    const controller = new AbortController();
    let active = true;
    filterProducts(apiFilters, { signal: controller.signal }).then(data => {
      if (active) setResult({ key: requestKey, retry, data, error: null });
    }).catch(error => {
      if (active && !controller.signal.aborted) {
        setResult(previous => ({ key: requestKey, retry, data: previous?.data || initialData, error }));
      }
    });
    return () => { active = false; controller.abort(); };
  }, [apiFilters, requestKey, retry, isInitial, initialData]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const drawer = drawerRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    drawer?.querySelector('button')?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') setMobileFilterOpen(false);
      if (event.key === 'Tab') {
        const elements = drawer?.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]');
        if (!elements?.length) return;
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [mobileFilterOpen]);

  const pushUrl = useCallback(next => {
    setResult(previous => ({ ...previous, data }));
    const query = productFilterQuery(next);
    window.history.pushState(null, '', query ? `?${query}` : window.location.pathname);
  }, [data]);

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
      ...ui,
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
  const pageHeading = selectedCategory?.name || "Products";
  const categoryDescriptionHtml = useMemo(() => {
    return sanitizeCategoryHtml(getCategoryDescription(selectedCategory));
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
            hideBrandFilter={Boolean(fixedFilters.context_brand_id || fixedFilters.brand_ids)}
            onToggleCategory={(slug) => pushUrl({ ...ui, category: slug, page: 1 })}
            onToggleSub={(slug) => pushUrl({ ...ui, sub_category: slug, page: 1 })}
            onToggleSubSub={(slug) => pushUrl({ ...ui, sub_sub_category: slug, page: 1 })}
          />
        </div>

        {/* Main Content */}
        <div className="col-12 col-lg-9" aria-busy={loading}>
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
            <div className="d-flex flex-column">
              <h1 className="fw-bold mb-0" style={{ fontSize: 18 }}>
                {pageHeading}
              </h1>
              <div className="text-muted small" role="status" aria-live="polite">
                {loading ? "Updating results…" : `Found: ${total}`}
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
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
                <option value="latest">Newest</option>
              </select>

              {/* Filter Button (Mobile only) */}
              <button
                ref={filterButtonRef}
                aria-haspopup="dialog"
                aria-expanded={mobileFilterOpen}
                className="btn btn-dark d-lg-none d-flex align-items-center gap-2"
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                style={{ minWidth: 90 }}
              >
                <i className="fas fa-filter"></i>
                Filter
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-warning d-flex align-items-center justify-content-between gap-2" role="alert">
              <span>Could not update products. Your filters are still selected.</span>
              <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setRetry(value => value + 1)}>Retry</button>
            </div>
          )}
          {loading && <div className="progress mb-3" style={{ height: 3 }} aria-hidden="true"><div className="progress-bar progress-bar-striped progress-bar-animated bg-dark w-100" /></div>}
          {/* Keep the existing results visible while updating. */}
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
              No products match your filters.
              <div><button type="button" className="btn btn-outline-dark mt-3" onClick={onReset}>Clear filters</button></div>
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
            className="category-seo-content__body rich-content"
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
              zIndex: 10000,
              transition: "background 0.2s",
            }}
            onClick={() => setMobileFilterOpen(false)}
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="mobile-filter-sidebar"
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              width: "90vw",
              maxWidth: 340,
              height: "100vh",
              background: "#fff",
              zIndex: 10001,
              boxShadow: "-2px 0 16px rgba(0,0,0,0.08)",
              display: "flex",
              flexDirection: "column",
              overflowY: "hidden",
              transition: "right 0.2s",
              padding: 0,
            }}
          >
            <div className="d-flex flex-shrink-0 justify-content-between align-items-center border-bottom px-3 py-2">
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
            <div className="p-3" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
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
            <div className="flex-shrink-0 bg-white border-top p-3">
              <button type="button" className="btn btn-dark w-100 rounded-pill" onClick={() => setMobileFilterOpen(false)}>
                {loading ? "Updating results…" : `Show ${total} results`}
              </button>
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
