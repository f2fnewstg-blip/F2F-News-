/**
 * Shared Tailwind class strings for the admin UI so every page stays visually consistent.
 * Brand: navy #071B55 / deep #06143D, red #ED101B, surface #F5F7FB.
 */
export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#202536] placeholder:text-slate-400 focus:border-[#071B55] focus:outline-none focus:ring-2 focus:ring-[#071B55]/15 disabled:cursor-not-allowed disabled:bg-slate-100";

export const labelCls = "mb-1 block text-sm font-medium text-[#202536]";
export const hintCls = "mt-1 text-xs text-slate-500";

const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export const btnPrimary = `${btn} bg-[#071B55] text-white hover:bg-[#06143D] focus-visible:ring-[#071B55]`;
export const btnAccent = `${btn} bg-[#ED101B] text-white hover:bg-[#c90d17] focus-visible:ring-[#ED101B]`;
export const btnSecondary = `${btn} border border-slate-300 bg-white text-[#202536] hover:bg-slate-50 focus-visible:ring-slate-400`;
export const btnGhost = `${btn} text-slate-600 hover:bg-slate-100 focus-visible:ring-slate-400`;
export const btnSm = "px-3! py-1.5! text-xs!";

export const cardCls = "rounded-xl border border-slate-200 bg-white shadow-sm";
export const cardPad = `${cardCls} p-5`;
export const pageTitle = "text-2xl font-bold text-[#071B55]";
export const thCls = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500";
export const tdCls = "px-4 py-3 align-middle text-sm text-[#202536]";
