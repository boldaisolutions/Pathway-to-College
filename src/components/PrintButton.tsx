"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-btn bg-accent px-4 py-[8px] text-[13px] font-semibold text-white transition hover:bg-accent-hover"
    >
      Print / Save as PDF
    </button>
  );
}
