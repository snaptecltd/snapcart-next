"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const START_WIDTH = 8;
const MAX_WIDTH = 92;

function clearTimer(timerRef) {
  if (timerRef.current) {
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }
}

function clearIntervalTimer(timerRef) {
  if (timerRef.current) {
    window.clearInterval(timerRef.current);
    timerRef.current = null;
  }
}

function isInternalNavigation(event, anchor) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }

  if (!anchor || anchor.target && anchor.target !== "_self" || anchor.hasAttribute("download")) {
    return false;
  }

  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#")) return false;

  const nextUrl = new URL(anchor.href, window.location.href);
  if (nextUrl.origin !== window.location.origin) return false;

  return nextUrl.href !== window.location.href;
}

function isDifferentUrl(nextUrl) {
  if (!nextUrl) return false;

  const current = new URL(window.location.href);
  const next = new URL(String(nextUrl), window.location.href);

  return next.origin === current.origin && next.href !== current.href;
}

export default function TopLoader() {
  const pathname = usePathname();
  const [progress, setProgress] = useState({ visible: false, width: 0 });
  const trickleTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);

  const finish = useCallback(() => {
    clearIntervalTimer(trickleTimerRef);
    clearTimer(fallbackTimerRef);

    setProgress((current) => {
      if (!current.visible) return current;
      return { visible: true, width: 100 };
    });

    clearTimer(hideTimerRef);
    hideTimerRef.current = window.setTimeout(() => {
      setProgress({ visible: false, width: 0 });
    }, 220);
  }, []);

  const start = useCallback(() => {
    clearTimer(hideTimerRef);
    clearTimer(fallbackTimerRef);

    setProgress((current) => ({
      visible: true,
      width: Math.max(current.width || 0, START_WIDTH),
    }));

    if (!trickleTimerRef.current) {
      trickleTimerRef.current = window.setInterval(() => {
        setProgress((current) => {
          if (!current.visible) return current;

          const nextWidth = current.width + (100 - current.width) * 0.08;
          return {
            visible: true,
            width: Math.min(nextWidth, MAX_WIDTH),
          };
        });
      }, 180);
    }

    fallbackTimerRef.current = window.setTimeout(finish, 8000);
  }, [finish]);

  useEffect(() => {
    const completeTimer = window.setTimeout(finish, 80);
    return () => window.clearTimeout(completeTimer);
  }, [pathname, finish]);

  useEffect(() => {
    const handleClick = (event) => {
      const target = event.target;
      const anchor = target instanceof Element ? target.closest("a[href]") : null;

      if (isInternalNavigation(event, anchor)) {
        start();
      }
    };

    const handlePopState = () => start();

    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    window.history.pushState = function patchedPushState(...args) {
      const shouldStart = isDifferentUrl(args[2]);
      if (shouldStart) start();

      const result = originalPushState.apply(this, args);
      if (shouldStart) window.setTimeout(finish, 500);

      return result;
    };

    window.history.replaceState = function patchedReplaceState(...args) {
      const shouldStart = isDifferentUrl(args[2]);
      if (shouldStart) start();

      const result = originalReplaceState.apply(this, args);
      if (shouldStart) window.setTimeout(finish, 500);

      return result;
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
      clearIntervalTimer(trickleTimerRef);
      clearTimer(hideTimerRef);
      clearTimer(fallbackTimerRef);
    };
  }, [finish, start]);

  return (
    <div
      aria-hidden="true"
      className="snapcart-top-loader"
      style={{
        opacity: progress.visible ? 1 : 0,
        transform: `scaleX(${Math.max(progress.width, 0) / 100})`,
      }}
    />
  );
}
