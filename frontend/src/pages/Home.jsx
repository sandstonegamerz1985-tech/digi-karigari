import { Link } from "react-router-dom";
import { api } from "../api";
import ProductCard from "../components/ProductCard";
import { EmptyState, ErrorBox, Loading } from "../components/States";
import { VerifiedBadge } from "../components/Tag";
import { useFetch } from "../hooks";
import { useLang } from "../i18n";

export default function Home() {
  const { lang, t } = useLang();

  const categories = useFetch(() => api.categories(), []);
  const products = useFetch(() => api.products({ limit: 4 }), []);
  const artisans = useFetch(() => api.artisans(), []);

  const heroCopy =
    lang === "hi"
      ? {
          eyebrow: "हाथों से बना, दिल से बनाया",
          description:
            "खूबसूरत हस्तशिल्प खोजें और उन्हें बनाने वाले कारीगरों से मिलें।",
          shop: "दुकान देखें",
          artisan: "कारीगर के रूप में शुरू करें",
          note:
            "दुकान बिना लॉगिन देख सकते हैं। कारीगर डैशबोर्ड के लिए लॉगिन ज़रूरी है।",
          imageAlt: "एक पुरुष और महिला साथ मिलकर कपड़े पर हस्तकला का काम कर रहे हैं",
          sectionLabel: "कारीगरों के हस्तशिल्प का बाज़ार",
        }
      : {
          eyebrow: "HANDMADE WITH PURPOSE",
          description:
            "Discover beautiful handmade pieces and meet the artisans who bring them to life.",
          shop: "Open Shop",
          artisan: "Start as Artisan",
          note:
            "Browse the shop without logging in. Sign in to access the artisan dashboard.",
          imageAlt: "A man and a woman working together on handmade textiles",
          sectionLabel: "Handmade crafts by artisans",
        };

  const categoryArtwork = (category) => {
    const name = category.toLowerCase();
    if (/pottery|ceramic|terracotta|clay/.test(name)) return "/images/craft-pottery.svg";
    if (/textile|fabric|cloth|weav|embroid|handloom|apparel/.test(name)) return "/images/craft-textiles.svg";
    if (/jewel|ornament|accessor/.test(name)) return "/images/craft-jewelry.svg";
    if (/wood|carv|furniture/.test(name)) return "/images/craft-woodwork.svg";
    if (/paint|art|canvas/.test(name)) return "/images/craft-painting.svg";
    if (/basket|cane|bamboo/.test(name)) return "/images/craft-weaving.svg";
    if (/metal|brass|copper|bell/.test(name)) return "/images/craft-metalwork.svg";
    return "/images/craft-general.svg";
  };

  return (
    <>
      <style>{`
        .artisan-story {
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(280px, 0.92fr);
          align-items: center;
          gap: clamp(1.5rem, 5vw, 4.5rem);
          padding-block: clamp(2rem, 5vw, 4rem);
        }
        .artisan-story__image-wrap {
          position: relative;
          overflow: hidden;
          min-height: 330px;
          border-radius: 24px;
          background: #ead7ba;
          box-shadow: 0 18px 40px rgba(55, 37, 23, 0.14);
        }
        .artisan-story__image {
          display: block;
          width: 100%;
          height: 100%;
          min-height: 330px;
          object-fit: cover;
        }
        .artisan-story__stamp {
          position: absolute;
          left: 1rem;
          bottom: 1rem;
          padding: 0.45rem 0.8rem;
          border: 1px solid rgba(255,255,255,0.72);
          border-radius: 999px;
          background: rgba(30, 42, 90, 0.88);
          color: #fff;
          font-size: 0.8rem;
          font-weight: 700;
        }
        .artisan-story__copy { max-width: 500px; }
        .artisan-story__eyebrow {
          margin: 0 0 0.65rem;
          color: var(--saffron-dark);
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .artisan-story__copy h2 {
          margin-bottom: 0.8rem;
          color: var(--indigo);
          font-size: clamp(1.8rem, 4vw, 3rem);
          line-height: 1.12;
        }
        .artisan-story__copy > p:not(.artisan-story__eyebrow) {
          margin: 0 0 1.4rem;
          color: var(--muted);
          font-size: 1.05rem;
        }
        .artisan-story__button { min-width: 170px; }
        @media (max-width: 760px) {
          .artisan-story {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
          .artisan-story__image-wrap,
          .artisan-story__image {
            min-height: 0;
            aspect-ratio: 4 / 3;
          }
          .artisan-story__copy { max-width: none; }
        }

        /* --- HERO CSS --- */
        .dk-hero {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          overflow: hidden;
          min-height: clamp(520px, 78svh, 780px);
          padding: clamp(3rem, 7vw, 6rem) 0;
          background: #342419;
          color: #fff;
        }

        .dk-hero__image {
          position: absolute;
          z-index: 0;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 45%;
        }

        .dk-hero::before {
          content: "";
          position: absolute;
          z-index: 1;
          inset: 0;
          background:
            linear-gradient(
              90deg,
              rgba(20, 16, 13, 0.86) 0%,
              rgba(20, 16, 13, 0.68) 43%,
              rgba(20, 16, 13, 0.17) 100%
            ),
            linear-gradient(
              0deg,
              rgba(20, 16, 13, 0.28) 0%,
              transparent 55%
            );
        }

        .dk-hero__content {
          position: relative;
          z-index: 2;
          max-width: 850px;
          padding-block: 1rem;
        }

        .dk-hero__eyebrow {
          display: inline-block;
          margin: 0 0 1.2rem;
          padding: 0.45rem 0.85rem;
          border: 1px solid rgba(255, 255, 255, 0.48);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          color: #ffe1b6;
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .dk-hero__title {
          display: flex;
          flex-direction: column;
          margin: 0 0 1.2rem;
          font-size: clamp(4rem, 9.5vw, 7.5rem);
          font-weight: 900;
          letter-spacing: -0.075em;
          line-height: 0.88;
          text-shadow: 0 6px 28px rgba(0, 0, 0, 0.35);
        }

        .dk-hero__title-first {
          color: #fff;
        }

        .dk-hero__title-second {
          color: #ffd18f;
        }

        .dk-hero__description {
          max-width: 52ch;
          margin: 0 0 1.7rem;
          color: rgba(255, 255, 255, 0.94);
          font-size: clamp(1.05rem, 2vw, 1.3rem);
        }

        .dk-hero__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
          align-items: center;
        }

        .dk-hero__button {
          min-width: 190px;
          padding: 0.75rem 1.3rem;
          font-size: 1rem;
        }

        .dk-hero__button--artisan {
          border-color: rgba(255, 255, 255, 0.9);
          background: rgba(255, 255, 255, 0.12);
          color: #fff;
          backdrop-filter: blur(6px);
        }

        .dk-home .dk-hero__button--artisan:hover {
          border-color: #fff;
          background: #fff;
          color: var(--indigo);
        }

        .dk-hero__note {
          margin: 1rem 0 0;
          color: rgba(255, 255, 255, 0.88);
          font-size: 0.92rem;
        }

        /* --- VISUAL GRID CATEGORIES CSS --- */
        .craft-visual-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 1.25rem;
          margin-top: 1.5rem;
        }

        .craft-image-card {
          position: relative;
          height: 160px;
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          align-items: flex-end;
          text-decoration: none;
          background-size: cover;
          background-position: center;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .craft-image-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
        }

        .craft-image-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.05) 100%);
          transition: background 0.3s ease;
        }

        .craft-image-card:hover::before {
          background: linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.15) 100%);
        }

        .craft-image-overlay {
          position: relative;
          z-index: 2;
          padding: 1.25rem;
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #fff;
        }

        .craft-image-overlay h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          color: #fff; /* Override any global link colors */
        }

        .craft-arrow {
          opacity: 0;
          transform: translateX(-10px);
          transition: all 0.3s ease;
          font-size: 1.2rem;
          color: #ffd18f;
        }

        .craft-image-card:hover .craft-arrow {
          opacity: 1;
          transform: translateX(0);
        }

        @media (max-width: 640px) {
          .dk-hero {
            min-height: max(560px, 76svh);
          }

          .dk-hero::before {
            background:
              linear-gradient(
                90deg,
                rgba(20, 16, 13, 0.82),
                rgba(20, 16, 13, 0.5)
              ),
              linear-gradient(
                0deg,
                rgba(20, 16, 13, 0.32),
                transparent 65%
              );
          }

          .dk-hero__title {
            font-size: clamp(3.7rem, 15vw, 5.3rem);
          }

          .dk-hero__actions {
            flex-direction: column;
            align-items: flex-start;
          }

          .dk-hero__button {
            width: min(100%, 320px);
          }
          
          .craft-visual-grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          }
        }
      `}</style>

      <div className="dk-home">
        <section
          className="dk-hero"
          aria-label={heroCopy.sectionLabel}
        >
          <img
            className="dk-hero__image"
            src="https://images.unsplash.com/photo-1792142033082-cd34e641960e?auto=format&fit=crop&w=2200&q=85"
            alt={heroCopy.imageAlt}
            loading="eager"
          />

          <div className="container dk-hero__content">
            <p className="dk-hero__eyebrow">{heroCopy.eyebrow}</p>

            <h1 className="dk-hero__title">
              <span className="dk-hero__title-first">Digi</span>
              <span className="dk-hero__title-second">Karigari</span>
            </h1>

            <p className="dk-hero__description">
              {heroCopy.description}
            </p>

            <div className="dk-hero__actions">
              <Link
                to="/shop"
                className="btn btn-light dk-hero__button"
              >
                {heroCopy.shop}
              </Link>

              <Link
                to="/seller"
                className="btn dk-hero__button dk-hero__button--artisan"
              >
                {heroCopy.artisan}
              </Link>
            </div>

            <p className="dk-hero__note">{heroCopy.note}</p>
          </div>
        </section>

        <section className="container section artisan-story">
          <div className="artisan-story__image-wrap">
            <img
              className="artisan-story__image"
              src="/images/artisan-handcraft.svg"
              alt={lang === "hi"
                ? "एक कारीगर हाथ से मिट्टी का बर्तन बनाते हुए"
                : "An artisan shaping a handmade clay pot on a pottery wheel"}
              loading="lazy"
            />
            <span className="artisan-story__stamp">
              {lang === "hi" ? "हाथों से बना" : "Made by hand"}
            </span>
          </div>
          <div className="artisan-story__copy">
            <p className="artisan-story__eyebrow">
              {lang === "hi" ? "हर रचना के पीछे एक कारीगर" : "A maker behind every piece"}
            </p>
            <h2>
              {lang === "hi" ? "कारीगरी को करीब से जानें" : "Crafted slowly. Made to last."}
            </h2>
            <p>
              {lang === "hi"
                ? "कारीगरों की कहानियां जानें और उन हुनरमंद हाथों से सीधे खरीदें जो हर वस्तु को खास बनाते हैं।"
                : "Meet the skilled hands behind every detail, and discover thoughtful handmade pieces directly from the people who create them."}
            </p>
            <Link to="/artisans" className="btn artisan-story__button">
              {lang === "hi" ? "कारीगरों से मिलें" : "Meet the artisans"}
            </Link>
          </div>
        </section>

        {/* --- VISUAL GRID CATEGORIES SECTION --- */}
        <section className="container section">
          <div className="section-head">
            <h2>{t("home.categories")}</h2>
            <Link to="/shop">{t("home.viewAll")}</Link>
          </div>

          <div className="craft-visual-grid">
            {(categories.data || []).map((category) => {

              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="craft-image-card"
                  style={{ backgroundImage: `url(${categoryArtwork(category)})` }}
                >
                  <div className="craft-image-overlay">
                    <h3>{category}</h3>
                    <span className="craft-arrow">→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{t("home.featured")}</h2>
            <Link to="/shop">{t("home.viewAll")}</Link>
          </div>

          {products.loading && <Loading />}
          <ErrorBox message={products.error} onRetry={products.reload} />

          {!products.loading &&
            !products.error &&
            products.data.length === 0 && (
              <EmptyState
                title={t("shop.emptyTitle")}
                text={t("home.noProducts")}
              />
            )}

          <div className="grid">
            {products.data &&
              products.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{t("home.artisans")}</h2>
            <Link to="/artisans">{t("home.viewAll")}</Link>
          </div>

          {artisans.loading && <Loading />}
          <ErrorBox message={artisans.error} onRetry={artisans.reload} />

          <div className="grid grid-3">
            {artisans.data &&
              artisans.data.map((artisan) => (
                <Link
                  key={artisan.id}
                  to={`/artisan/${artisan.id}`}
                  className="card card-body artisan-card"
                >
                  <div className="avatar">{artisan.name[0]}</div>

                  <h3>
                    {artisan.name}{" "}
                    <VerifiedBadge verified={artisan.verified} />
                  </h3>

                  <p className="muted">
                    {artisan.craft} · {artisan.city}
                  </p>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </>
  );
}
