import Script from "next/script";
import { getMarketingTools } from "@/lib/api/seo.service";

function cleanId(value) {
  return value ? String(value).trim() : "";
}

function scriptUrl(tool, fallback) {
  return tool.script_src || fallback;
}

function renderNoscript(tool, fallbackSrc, alt) {
  const src = tool.noscript_src || fallbackSrc;
  if (!src) return null;

  return (
    <noscript key={`${tool.type}-noscript`}>
      <img
        height="1"
        width="1"
        style={{ display: "none" }}
        src={src}
        alt={alt || ""}
      />
    </noscript>
  );
}

function GoogleAnalytics({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <>
      <Script
        id="snapcart-google-analytics-src"
        src={scriptUrl(tool, `https://www.googletagmanager.com/gtag/js?id=${id}`)}
        strategy="afterInteractive"
      />
      <Script id="snapcart-google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${id}');
        `}
      </Script>
    </>
  );
}

function GoogleTagManager({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;
  const src = tool.script_src || `https://www.googletagmanager.com/gtm.js?id=${id}`;

  return (
    <>
      <Script id="snapcart-google-tag-manager" strategy="afterInteractive">
        {`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          '${src}'+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${id}');
        `}
      </Script>
      <noscript key="google-tag-manager-noscript">
        <iframe
          src={tool.noscript_src || `https://www.googletagmanager.com/ns.html?id=${id}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}

function MetaPixel({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <>
      <Script id="snapcart-meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          '${scriptUrl(tool, "https://connect.facebook.net/en_US/fbevents.js")}');
          fbq('init', '${id}');
          fbq('track', '${tool.event_name || "PageView"}');
        `}
      </Script>
      {renderNoscript(
        tool,
        `https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1`,
        "Meta Pixel"
      )}
    </>
  );
}

function LinkedInInsight({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <>
      <Script id="snapcart-linkedin-insight" strategy="afterInteractive">
        {`
          _linkedin_partner_id = '${id}';
          window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
          window._linkedin_data_partner_ids.push(_linkedin_partner_id);
          (function(l) {
            if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
            window.lintrk.q=[]}
            var s = document.getElementsByTagName('script')[0];
            var b = document.createElement('script');
            b.type = 'text/javascript';b.async = true;
            b.src = '${scriptUrl(tool, "https://snap.licdn.com/li.lms-analytics/insight.min.js")}';
            s.parentNode.insertBefore(b, s);
          })(window.lintrk);
        `}
      </Script>
      {renderNoscript(
        tool,
        `https://px.ads.linkedin.com/collect/?pid=${id}&fmt=gif`,
        "LinkedIn Insight"
      )}
    </>
  );
}

function PinterestTag({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <Script id="snapcart-pinterest-tag" strategy="afterInteractive">
      {`
        !function(e){if(!window.pintrk){window.pintrk = function () {
        window.pintrk.queue.push(Array.prototype.slice.call(arguments))};
        var n=window.pintrk;n.queue=[],n.version="3.0";
        var t=document.createElement("script");t.async=!0,t.src=e;
        var r=document.getElementsByTagName("script")[0];
        r.parentNode.insertBefore(t,r)}}('${scriptUrl(tool, "https://s.pinimg.com/ct/core.js")}');
        pintrk('load', '${id}');
        pintrk('page');
      `}
    </Script>
  );
}

function SnapchatTag({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <Script id="snapcart-snapchat-tag" strategy="afterInteractive">
      {`
        (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
        {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
        a.queue=[];var s='script',r=t.createElement(s);r.async=!0;
        r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u);
        })(window,document,'${scriptUrl(tool, "https://sc-static.net/scevent.min.js")}');
        snaptr('init', '${id}');
        snaptr('track', '${tool.event_name || "PAGE_VIEW"}');
      `}
    </Script>
  );
}

function TikTokTag({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <Script id="snapcart-tiktok-tag" strategy="afterInteractive">
      {`
        !function (w, d, t) {
          w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
          ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
          ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
          for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
          ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
          ttq.load=function(e,n){var i='${scriptUrl(tool, "https://analytics.tiktok.com/i18n/pixel/events.js")}';
          ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
          var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
          var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
          ttq.load('${id}');
          ttq.page();
        }(window, document, 'ttq');
      `}
    </Script>
  );
}

function TwitterTag({ tool }) {
  const id = cleanId(tool.script_id);
  if (!id) return null;

  return (
    <Script id="snapcart-twitter-tag" strategy="afterInteractive">
      {`
        !function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?
        s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',
        s.queue=[],u=t.createElement(n),u.async=!0,u.src='${scriptUrl(tool, "https://static.ads-twitter.com/uwt.js")}',
        a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}
        (window,document,'script');
        twq('config','${id}');
      `}
    </Script>
  );
}

function MarketingTool({ tool }) {
  switch (tool.type) {
    case "google_analytics":
      return <GoogleAnalytics tool={tool} />;
    case "google_tag_manager":
      return <GoogleTagManager tool={tool} />;
    case "meta_pixel":
      return <MetaPixel tool={tool} />;
    case "linkedin_insight":
      return <LinkedInInsight tool={tool} />;
    case "pinterest_tag":
      return <PinterestTag tool={tool} />;
    case "snapchat_tag":
      return <SnapchatTag tool={tool} />;
    case "tiktok_tag":
      return <TikTokTag tool={tool} />;
    case "twitter_tag":
      return <TwitterTag tool={tool} />;
    default:
      return tool.script_src ? (
        <Script
          id={`snapcart-marketing-${tool.type}`}
          src={tool.script_src}
          strategy="afterInteractive"
        />
      ) : null;
  }
}

export default async function MarketingScripts() {
  let tools = [];

  try {
    tools = await getMarketingTools();
  } catch (error) {
    console.error("Failed to load marketing tools:", error);
  }

  if (!tools.length) return null;

  return tools.map((tool) => (
    <MarketingTool key={`${tool.type}-${tool.script_id || tool.script_src}`} tool={tool} />
  ));
}
