import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import {
  CATEGORIES, PRODUCTS, SHOP_INFO, discountPercent, formatPrice, getCategory, getProduct, isOnSale,
  type CategoryId, type Product,
} from '../../shared/mock/shop';
import { ProductArt } from '../../components/shop/ProductArt';

type Route = { product?: string; category?: CategoryId; sale: boolean; campaign?: string; fromWeather: boolean };

function readRoute(): Route {
  const q = new URLSearchParams(location.search);
  const cat = q.get('category');
  return {
    product: q.get('product') ?? undefined,
    category: cat && getCategory(cat) ? (cat as CategoryId) : undefined,
    sale: q.get('sale') === '1',
    campaign: q.get('utm_campaign') ?? undefined,
    fromWeather: q.get('utm_source') === 'velopogoda',
  };
}

function toUrl(r: Route): string {
  const q = new URLSearchParams();
  if (r.product) q.set('product', r.product);
  if (r.category) q.set('category', r.category);
  if (r.sale) q.set('sale', '1');
  if (r.fromWeather) q.set('utm_source', 'velopogoda');
  if (r.campaign) q.set('utm_campaign', r.campaign);
  const s = q.toString();
  return location.pathname + (s ? `?${s}` : '');
}

const WEATHER_TEXT: Record<string, string> = {
  rain: 'надворі дощ',
  wind: 'сильний вітер',
  cold: 'мороз і слизько',
  light: 'туман і погана видимість',
  sun: 'сонячно',
  all: 'гарна погода для поїздки',
};

export default function ShopApp() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [cartNote, setCartNote] = useState(false);

  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const go = (next: Partial<Route>) => (e?: MouseEvent) => {
    e?.preventDefault();
    const r = { ...route, product: undefined, ...next };
    history.pushState(null, '', toUrl(r));
    setRoute(r);
    setCartNote(false);
    scrollTo({ top: 0 });
  };
  const href = (next: Partial<Route>) => toUrl({ ...route, product: undefined, ...next });

  const product = route.product ? getProduct(route.product) : undefined;

  useEffect(() => {
    document.title = product ? `${product.title} — ${SHOP_INFO.name}` : `${SHOP_INFO.name} — демо-магазин`;
  }, [product]);

  return (
    <div className="page">
      <header className="top">
        <div className="wrap top__inner">
          <a className="logo" href={href({ category: undefined, sale: false })} onClick={go({ category: undefined, sale: false })}>
            <span className="logo__mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="16" cy="40" r="10"/><circle cx="48" cy="40" r="10"/><path d="M16 40l8-16h16l8 16M24 24l8 16h-16M40 24l-8 16"/></svg>
            </span>
            <span className="logo__name">{SHOP_INFO.name}</span>
          </a>
          <span className="tagline">{SHOP_INFO.tagline}</span>
          <span className="demo-badge">Демо</span>
        </div>
      </header>

      {route.fromWeather && (
        <div className="weather-banner">
          <div className="wrap">
            <b>З «Велопогоди»:</b> {WEATHER_TEXT[route.campaign ?? 'all'] ?? WEATHER_TEXT.all}
            {route.category
              ? ` — підібрали товари «${getCategory(route.category)!.title.toLowerCase()}»`
              : route.sale ? ' — ось наші знижки' : ' — гарної поїздки'}.
          </div>
        </div>
      )}

      <main className="wrap main">
        {product ? (
          <ProductPage product={product} go={go} href={href} cartNote={cartNote} onCart={() => setCartNote(true)} />
        ) : (
          <Catalog route={route} go={go} href={href} />
        )}
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>{SHOP_INFO.delivery}</p>
          <p className="muted">{SHOP_INFO.demoNote}</p>
        </div>
      </footer>
    </div>
  );
}

type Nav = { go: (n: Partial<Route>) => (e?: MouseEvent) => void; href: (n: Partial<Route>) => string };

function Catalog({ route, go, href }: { route: Route } & Nav) {
  const cat = route.category ? getCategory(route.category) : undefined;
  const items = useMemo(
    () =>
      PRODUCTS.filter((p) => !route.category || p.category === route.category)
        .filter((p) => !route.sale || isOnSale(p))
        .sort((a, b) => Number(b.inStock) - Number(a.inStock) || discountPercent(b) - discountPercent(a)),
    [route.category, route.sale],
  );

  return (
    <>
      <div className="catalog-head">
        <h1>{cat ? cat.title : 'Усі товари'}{route.sale ? ' зі знижкою' : ''}</h1>
        {cat?.weatherHint && <p className="muted">Підбірка на погоду: {cat.weatherHint}</p>}
      </div>

      <nav className="chips" aria-label="Категорії">
        <a className={`chip ${!route.category ? 'chip--on' : ''}`} href={href({ category: undefined })} onClick={go({ category: undefined })}>Усі</a>
        {CATEGORIES.map((c) => (
          <a key={c.id} className={`chip ${route.category === c.id ? 'chip--on' : ''}`} href={href({ category: c.id })} onClick={go({ category: c.id })}
            aria-current={route.category === c.id ? 'page' : undefined}>
            {c.title}
          </a>
        ))}
      </nav>

      <div className="toolbar">
        <label className="toggle">
          <input type="checkbox" checked={route.sale} onChange={(e) => go({ category: route.category, sale: e.target.checked })()} />
          Лише зі знижкою
        </label>
        <span className="muted">{items.length} {plural(items.length, 'товар', 'товари', 'товарів')}</span>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <p>У цій категорії зараз немає знижок.</p>
          <a className="btn btn--ghost" href={href({ category: route.category, sale: false })} onClick={go({ category: route.category, sale: false })}>
            Показати всі товари категорії
          </a>
        </div>
      ) : (
        <ul className="grid">
          {items.map((p) => (
            <li key={p.id}><ProductCard p={p} go={go} href={href} /></li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProductCard({ p, go, href }: { p: Product } & Nav) {
  const tint = getCategory(p.category)!.tint;
  return (
    <a className={`card ${p.inStock ? '' : 'card--out'}`} href={href({ product: p.id, category: p.category })} onClick={go({ product: p.id, category: p.category })}>
      <div className="card__art">
        <ProductArt art={p.art} tint={tint} />
        {isOnSale(p) && <span className="sale-badge">−{discountPercent(p)}%</span>}
        {!p.inStock && <span className="out-badge">Немає в наявності</span>}
      </div>
      <span className="card__title">{p.title}</span>
      <span className="card__short muted">{p.short}</span>
      <Price p={p} />
    </a>
  );
}

function Price({ p, big = false }: { p: Product; big?: boolean }) {
  return (
    <span className={`price ${big ? 'price--big' : ''}`}>
      <span className={isOnSale(p) ? 'price__now price__now--sale' : 'price__now'}>{formatPrice(p.price)}</span>
      {isOnSale(p) && <s className="price__old">{formatPrice(p.oldPrice!)}</s>}
    </span>
  );
}

function ProductPage({ product: p, go, href, cartNote, onCart }: { product: Product; cartNote: boolean; onCart: () => void } & Nav) {
  const cat = getCategory(p.category)!;
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);
  return (
    <>
      <a className="back" href={href({ category: p.category })} onClick={go({ category: p.category })}>← {cat.title}</a>
      <article className="product">
        <div className="product__art">
          <ProductArt art={p.art} tint={cat.tint} size={220} />
          {isOnSale(p) && <span className="sale-badge sale-badge--big">−{discountPercent(p)}%</span>}
        </div>
        <div className="product__info">
          <span className="muted">{cat.title}</span>
          <h1>{p.title}</h1>
          <Price p={p} big />
          <span className={p.inStock ? 'stock stock--in' : 'stock stock--out'}>{p.inStock ? 'Є в наявності' : 'Немає в наявності'}</span>
          <p>{p.description}</p>
          <dl className="specs">
            {p.specs.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <button type="button" className="btn" disabled={!p.inStock} onClick={onCart}>
            {p.inStock ? 'Додати в кошик' : 'Повідомити про надходження'}
          </button>
          {cartNote && <p className="note" role="status">Це демо-магазин — замовлення не оформлюється.</p>}
          <p className="muted small">{SHOP_INFO.delivery}</p>
        </div>
      </article>

      {related.length > 0 && (
        <section className="related">
          <h2>Ще з категорії «{cat.title}»</h2>
          <ul className="grid">
            {related.map((r) => <li key={r.id}><ProductCard p={r} go={go} href={href} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}

function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
