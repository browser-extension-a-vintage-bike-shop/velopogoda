import type { ProductArt as ArtId } from '../../shared/mock/shop';

/** Прості ілюстрації товарів (64×64, обведення). Замінюються на фото, коли будуть справжні товари. */
const ART: Record<ArtId, string> = {
  poncho: '<path d="M32 10c-6 0-9 4-9 8l-15 26c6 4 15 6 24 6s18-2 24-6L41 18c0-4-3-8-9-8z"/><path d="M23 18c3 3 15 3 18 0M32 21v29"/><path d="M14 54l-2 4M32 54v4M50 54l2 4" stroke-dasharray="1 4"/>',
  fenders: '<path d="M8 40a16 16 0 0 1 32 0"/><path d="M28 40a16 16 0 0 1 28-10"/><path d="M12 40v4M36 40v4M30 38l-2 6"/>',
  'saddle-cover': '<path d="M10 26c0-6 10-8 22-8 14 0 22 4 22 10 0 4-6 6-12 6H24c-8 0-14-3-14-8z"/><path d="M14 30c6 3 30 3 36 0" stroke-dasharray="2 3"/><path d="M30 34v16M24 50h12"/>',
  bag: '<rect x="12" y="20" width="40" height="30" rx="6"/><path d="M12 30h40M22 20v-6h20v6M28 30v6h8v-6"/>',
  gaiters: '<path d="M22 8h12v34l10 6v8H18V42l4-2z"/><path d="M22 18h12M22 26h12M22 34h12"/>',
  jacket: '<path d="M24 10l8 6 8-6 12 6 4 18-8 2-2-8v28H22V28l-2 8-8-2 4-18z"/><path d="M32 16v40M26 30h4"/>',
  buff: '<path d="M20 14c0-2 24-2 24 0v36c0 2-24 2-24 0z"/><path d="M20 14c0 2 24 2 24 0M20 26c8 2 16 2 24 0M20 38c8 2 16 2 24 0"/>',
  vest: '<path d="M24 10l8 8 8-8 8 4v42H16V14z"/><path d="M32 18v38M16 30h10M38 30h10"/>',
  gloves: '<path d="M20 54V30l-6-8 4-3 6 6V14a3 3 0 0 1 6 0v12-14a3 3 0 0 1 6 0v14-12a3 3 0 0 1 6 0v28c0 8-4 14-12 14z"/><path d="M20 46h24"/>',
  sweater: '<path d="M24 10h16l14 8-4 14-6-2v26H20V30l-6 2-4-14z"/><path d="M26 10c2 4 10 4 12 0M20 46h24"/>',
  hat: '<path d="M14 44c0-14 8-26 18-26s18 12 18 26z"/><path d="M12 44h40v6H12zM32 18v-6"/><circle cx="32" cy="10" r="3"/>',
  tire: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="14"/><path d="M32 6v4M32 54v4M6 32h4M54 32h4M14 14l3 3M47 47l3 3M14 50l3-3M47 17l3-3"/>',
  lamp: '<path d="M16 22h22a12 12 0 0 1 0 20H16z"/><path d="M16 22v20M44 26l10-4M46 32h10M44 38l10 4M24 42v8M20 50h8"/>',
  taillight: '<rect x="22" y="12" width="20" height="40" rx="8"/><path d="M26 22h12M26 32h12M26 42h12"/>',
  'reflective-vest': '<path d="M24 10l8 8 8-8 8 4v42H16V14z"/><path d="M16 32h32M16 42h32"/>',
  clips: '<path d="M14 24a18 10 0 0 1 36 0M14 24v6M50 24v6"/><path d="M14 40a18 10 0 0 1 36 0M14 40v6M50 40v6"/>',
  glasses: '<path d="M8 26h48"/><path d="M12 26c0 10 4 14 9 14s8-4 8-14M35 26c0 10 3 14 8 14s9-4 9-14"/>',
  bottle: '<path d="M26 8h12v6l4 6v34a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V20l4-6z"/><path d="M22 30h20M22 44h20"/>',
  cap: '<path d="M12 40c0-12 9-22 20-22s20 10 20 22z"/><path d="M12 40h44c0 4-6 6-12 6"/><path d="M32 18v22"/>',
  bike: '<circle cx="16" cy="40" r="10"/><circle cx="48" cy="40" r="10"/><path d="M16 40l8-16h16l8 16M24 24l8 16h-16M40 24l-8 16M22 18h6M38 18l2 6"/>',
  saddle: '<path d="M10 22c0-6 10-8 22-8 14 0 22 4 22 10 0 4-6 6-12 6H24c-8 0-14-3-14-8z"/><path d="M26 30v6c0 4-6 4-6 8M38 30v6c0 4 6 4 6 8M30 30v20M24 50h12"/>',
  bell: '<path d="M18 40a14 14 0 0 1 28 0z"/><path d="M14 40h36M32 26v-6M28 20h8M32 44v6"/>',
};

export function ProductArt({ art, tint, size = 96 }: { art: ArtId; tint: string; size?: number }) {
  return (
    <div className="art" style={{ background: tint }} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: ART[art] }}
      />
    </div>
  );
}
