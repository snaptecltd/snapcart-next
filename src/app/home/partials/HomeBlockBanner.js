import { getHomeBlockBanner } from "@/lib/api/global.service";

export default async function HomeBlockBanner() {
  let banner = null;

  try {
    const data = await getHomeBlockBanner();
    banner = data?.data || data || null;
  } catch (error) {
    console.error("HomeBlockBanner error:", error);
    return null;
  }

  const image = banner?.photo_full_url?.path || banner?.image || null;
  if (!image) return null;

  const content = (
    <img
      src={image}
      alt={banner.title || "Home Block Banner"}
      width={1440}
      height={320}
      className="home-block-banner-image"
      loading="lazy"
      decoding="async"
    />
  );

  return (
    <section className="py-4 home-block-banner-section">
      <div className="container">
        <div className="home-block-banner-frame">
          {banner.url ? (
            <a href={banner.url} className="d-block w-100 h-100">
              {content}
            </a>
          ) : (
            content
          )}
        </div>
      </div>
    </section>
  );
}
