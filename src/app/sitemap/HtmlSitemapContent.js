"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./sitemap.module.css";

function LinkList({ items }) {
  return (
    <ul className={styles.linkGrid}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={styles.siteLink}>
            <span>{item.label}</span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HtmlSitemapContent({ coreLinks, sections }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const filteredSections = useMemo(
    () =>
      sections.map((section) => ({
        ...section,
        items: normalizedQuery
          ? section.items.filter((item) =>
              `${item.label} ${item.href}`.toLocaleLowerCase().includes(normalizedQuery)
            )
          : section.items,
      })),
    [normalizedQuery, sections]
  );

  const filteredCoreLinks = useMemo(
    () =>
      normalizedQuery
        ? coreLinks.filter((item) =>
            `${item.label} ${item.href}`.toLocaleLowerCase().includes(normalizedQuery)
          )
        : coreLinks,
    [coreLinks, normalizedQuery]
  );

  const totalLinks = coreLinks.length + sections.reduce((total, section) => total + section.items.length, 0);
  const visibleLinks =
    filteredCoreLinks.length +
    filteredSections.reduce((total, section) => total + section.items.length, 0);

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="sitemap-title">
        <div className="container">
          <div className={styles.eyebrow}>Website directory</div>
          <h1 id="sitemap-title" className={styles.title}>HTML Sitemap</h1>
          <p className={styles.intro}>
            Find products, categories, brands and useful information through one clear,
            accessible directory.
          </p>

          <div className={styles.searchWrap}>
            <label htmlFor="sitemap-search" className={styles.searchLabel}>
              Search this sitemap
            </label>
            <div className={styles.searchField}>
              <span aria-hidden="true">⌕</span>
              <input
                id="sitemap-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, categories or pages..."
                autoComplete="off"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear sitemap search">
                  Clear
                </button>
              )}
            </div>
            <p className={styles.resultCount} aria-live="polite">
              {normalizedQuery
                ? `${visibleLinks} of ${totalLinks} links match your search`
                : `${totalLinks} internal links organized by section`}
            </p>
          </div>
        </div>
      </section>

      <div className={`container ${styles.content}`}>
        {filteredCoreLinks.length > 0 && (
          <section className={styles.section} aria-labelledby="main-pages-heading">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="main-pages-heading">Main Pages</h2>
                <p>Popular destinations and essential customer services.</p>
              </div>
              <span className={styles.count}>{filteredCoreLinks.length}</span>
            </div>
            <LinkList items={filteredCoreLinks} />
          </section>
        )}

        {filteredSections.map((section) =>
          section.items.length ? (
            <details
              className={styles.section}
              key={section.key}
              open={section.defaultOpen || Boolean(normalizedQuery)}
            >
              <summary className={styles.sectionHeader}>
                <div>
                  <h2>{section.title}</h2>
                  <p>{section.description}</p>
                </div>
                <span className={styles.summaryMeta}>
                  <span className={styles.count}>{section.items.length}</span>
                  <span className={styles.chevron} aria-hidden="true">⌄</span>
                </span>
              </summary>
              <LinkList items={section.items} />
            </details>
          ) : null
        )}

        {visibleLinks === 0 && (
          <div className={styles.emptyState} role="status">
            <h2>No matching links</h2>
            <p>Try a product name, category, brand or a shorter search term.</p>
            <button type="button" onClick={() => setQuery("")}>Show all pages</button>
          </div>
        )}
      </div>
    </main>
  );
}
