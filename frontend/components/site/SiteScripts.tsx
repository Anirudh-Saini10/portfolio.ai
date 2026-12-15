"use client";

import { useEffect } from "react";

type W = Window & { __siteEl?: Element | null };

/** Loads the street, then the site script, in that order, once per document. */
export default function SiteScripts({ version }: { version: string }) {
  useEffect(() => {
    const w = window as W;
    const el = document.getElementById("site");
    if (w.__siteEl) {
      // The scripts already ran in this document. If React has since mounted fresh markup
      // (a client-side navigation back to the site), the old handlers point at old nodes: reload.
      if (w.__siteEl !== el) location.reload();
      return;
    }
    w.__siteEl = el;
    for (const src of ["/site/street.js", "/site/app.js"]) {
      const s = document.createElement("script");
      s.src = `${src}?v=${version}`;
      s.async = false;
      document.body.appendChild(s);
    }
  }, [version]);
  return null;
}
