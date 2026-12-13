"use client";

import { useState } from "react";

export default function Share({ url, title }: { url: string; title: string }) {
  const [label, setLabel] = useState("Share");
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Copied!");
      setTimeout(() => setLabel("Share"), 2200);
    } catch {
      window.prompt("Copy card link", url);
    }
  }
  return <button onClick={share} aria-live="polite" className="flex items-center gap-2 min-h-11 cursor-pointer font-semibold text-sm text-brand-500">
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>
    </svg>{label}
  </button>;
}
