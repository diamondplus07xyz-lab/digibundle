import React, { useEffect } from 'react';
import { 
  PRIMARY_DOMAIN,
  getOrganizationSchema, 
  getWebSiteSchema, 
  getProductSchema, 
  getBreadcrumbListSchema, 
  getFAQPageSchema, 
  getHowToSchema,
  getFeaturedItemListSchema,
  getCollectionPageSchema
} from '../utils/seoStructuredData';
import { isInternationalVisitor, getUserCurrency, getBundleUsdPrice, getBundleLocalPrice } from '../utils/geoPricing';

function localizeInrText(text, currency) {
  if (!text || !text.includes('₹')) return text;
  return text.replace(/₹\s*(\d+)/g, (_, numStr) => {
    const inr = Number(numStr);
    if (inr === 99) return currency.format(currency.gtaPrice);
    if (inr >= 299) return currency.format(currency.maxPrice);
    return currency.format(getBundleLocalPrice({ price: inr }, currency.code));
  });
}

export default function SEOHead({ 
  config = {}, 
  activeCategory = 'all', 
  activeBundle = null, 
  activeNiche = null,
  activePath = '/',
  bundles = [],
  searchQuery = '',
  categories = [],
  faqs = []
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const isIntl = isInternationalVisitor();
    const currency = getUserCurrency();
    const minStartingPrice = isIntl ? currency.format(currency.minPrice) : '₹49';

    // 1. Determine Dynamic Title & Description
    let pageTitle = config.seoTitle || `Cheap Reels | 2,50,000+ Ready-to-Post HD Reels Bundles starting @ ${minStartingPrice}`;
    if (isIntl && pageTitle.includes('₹')) {
      pageTitle = localizeInrText(pageTitle, currency);
    }

    let pageDescription = config.seoDescription || 'Download 2,50,000+ ready-to-post 1080p Full HD watermark-free vertical reels bundles across 130+ viral niches. Instant Google Drive cloud link access at flat 95% OFF!';
    if (isIntl && pageDescription.includes('₹')) {
      pageDescription = localizeInrText(pageDescription, currency);
    }

    let pageKeywords = config.seoKeywords || 'reels bundle, viral reels, instagram reels pack, motivation reels, ai fitness reels, cheap reels download, watermark free reels 1080p, shorts bundle';
    let canonicalPath = '/';
    let breadcrumbs = [];

    if (activeBundle) {
      pageTitle = `${activeBundle.title} | Cheap Reels`;
      const bundlePriceDisplay = isIntl ? `$${getBundleUsdPrice(activeBundle)} USD` : `₹${activeBundle.price}`;
      pageDescription = `Get ${activeBundle.clipCount || '1000+'} 1080p Full HD ${activeBundle.title}. No watermark, instant Google Drive link at just ${bundlePriceDisplay}. Full commercial rights included.`;
      canonicalPath = `/bundle/${activeBundle.id}`;
      breadcrumbs = [
        { name: activeBundle.categoryLabel || 'Bundles', url: `/category/${activeBundle.category}` },
        { name: activeBundle.title, url: `/bundle/${activeBundle.id}` }
      ];
    } else if (activeNiche) {
      pageTitle = activeNiche.metaTitle || `${activeNiche.title || activeNiche.h1} | Cheap Reels`;
      pageDescription = activeNiche.metaDescription || activeNiche.intro || pageDescription;
      if (Array.isArray(activeNiche.keywords) && activeNiche.keywords.length > 0) {
        pageKeywords = activeNiche.keywords.join(', ');
      } else if (typeof activeNiche.keywords === 'string' && activeNiche.keywords.trim()) {
        pageKeywords = activeNiche.keywords;
      }
      canonicalPath = `/niche/${activeNiche.slug}`;
      breadcrumbs = [
        { name: activeNiche.title || activeNiche.h1, url: canonicalPath }
      ];
    } else if (activeCategory && activeCategory !== 'all') {
      const catObj = categories.find(c => c.id === activeCategory);
      const catName = catObj ? catObj.label : activeCategory;
      pageTitle = `${catName} Bundles (1080p Full HD Watermark Free) | Cheap Reels`;
      pageDescription = `Download premium viral ${catName} ready-to-post vertical video bundles. 100% watermark-free with instant Google Drive links starting at ${minStartingPrice}.`;
      canonicalPath = `/category/${activeCategory}`;
      breadcrumbs = [
        { name: catName, url: `/category/${activeCategory}` }
      ];
    } else if (searchQuery) {
      pageTitle = `Search: "${searchQuery}" Reels Bundles | Cheap Reels`;
      pageDescription = `Find viral 1080p Full HD ready-to-post reels bundles matching "${searchQuery}". Instant Google Drive delivery in 5 seconds.`;
    } else {
      const normalizedPath = (activePath || '/').split('?')[0].replace(/\/+$/, '') || '/';
      const lowerPath = normalizedPath.toLowerCase();

      if (lowerPath === '/pricing') {
        canonicalPath = '/pricing';
        pageTitle = `Reels Bundle Pricing (Starting @ ${minStartingPrice}) | Cheap Reels`;
        pageDescription = `Compare Cheap Reels bundle pricing starting at ${minStartingPrice}. Get 1,000+ to 2,00,000+ ready-to-post 1080p Full HD watermark-free reels with instant Google Drive delivery.`;
        breadcrumbs = [{ name: 'Pricing', url: '/pricing' }];
      } else if (lowerPath === '/how-it-works') {
        canonicalPath = '/how-it-works';
        pageTitle = 'How It Works — Instant Google Drive Reels Delivery | Cheap Reels';
        pageDescription = 'Learn how Cheap Reels unlocks 1080p Full HD watermark-free reels bundles on-screen and via WhatsApp in 5 seconds through Google Drive.';
        breadcrumbs = [{ name: 'How It Works', url: '/how-it-works' }];
      } else if (lowerPath === '/reviews') {
        canonicalPath = '/reviews';
        pageTitle = 'Customer Reviews & Creator Testimonials | Cheap Reels';
        pageDescription = 'Read verified reviews from 15,000+ Instagram Reels, YouTube Shorts, and social media agency creators using Cheap Reels bundles.';
        breadcrumbs = [{ name: 'Reviews', url: '/reviews' }];
      } else if (lowerPath === '/faq') {
        canonicalPath = '/faq';
        pageTitle = 'Frequently Asked Questions (FAQ) | Cheap Reels';
        pageDescription = 'Answers to common questions about Cheap Reels commercial licensing, 1080p watermark-free video quality, and instant Google Drive access.';
        breadcrumbs = [{ name: 'FAQ', url: '/faq' }];
      } else if (lowerPath === '/about') {
        canonicalPath = '/about';
        pageTitle = 'About Cheap Reels — Ready-to-Post 1080p Reels Store';
        pageDescription = 'Learn about Cheap Reels: empowering faceless creators and agencies with 2,50,000+ watermark-free 1080p vertical video bundles.';
        breadcrumbs = [{ name: 'About Us', url: '/about' }];
      } else if (lowerPath === '/contact') {
        canonicalPath = '/contact';
        pageTitle = 'Contact Support (WhatsApp & Email) | Cheap Reels';
        pageDescription = 'Contact Cheap Reels support via WhatsApp or email for order assistance, custom reels bundles, and 7-day link replacement.';
        breadcrumbs = [{ name: 'Contact', url: '/contact' }];
      } else if (lowerPath === '/terms') {
        canonicalPath = '/terms';
        pageTitle = 'Terms of Service & Commercial License | Cheap Reels';
        pageDescription = 'Read Cheap Reels Terms of Service, digital Google Drive delivery terms, and commercial & resell rights for vertical video reels.';
        breadcrumbs = [{ name: 'Terms of Service', url: '/terms' }];
      } else if (lowerPath === '/refund') {
        canonicalPath = '/refund';
        pageTitle = 'Refund & 7-Day Link Replacement Policy | Cheap Reels';
        pageDescription = 'Read Cheap Reels Refund Policy and 7-day broken link replacement guarantee for digital Google Drive reels bundles.';
        breadcrumbs = [{ name: 'Refund Policy', url: '/refund' }];
      } else if (lowerPath.startsWith('/guide/')) {
        const slug = normalizedPath.replace(/^\/guide\//i, '').replace(/\/+$/, '');
        const guideTitle = slug
          .split('-')
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ') || 'Creator Reels Guide';
        canonicalPath = `/guide/${slug}`;
        pageTitle = `${guideTitle} | Cheap Reels Guide`;
        pageDescription = `${guideTitle}: actionable strategies for growing Instagram Reels and YouTube Shorts using 1080p watermark-free ready-to-post video bundles.`;
        breadcrumbs = [{ name: guideTitle, url: canonicalPath }];
      }
    }

    // 2. Set Document Title
    document.title = pageTitle;

    // 3. Helper to update or create meta tags
    const setMetaTag = (selector, attr, attrVal, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', pageDescription);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', pageKeywords);
    const robotsContent = (searchQuery && searchQuery.trim() && !activeBundle && !activeNiche)
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    setMetaTag('meta[name="robots"]', 'name', 'robots', robotsContent);
    setMetaTag('meta[name="google-site-verification"]', 'name', 'google-site-verification', '52iB3jq7O_eOpTnutctWvgYo0yqXIIKMWIpZDpVwyZw');

    // Canonical Link
    const fullCanonicalUrl = `${PRIMARY_DOMAIN}${canonicalPath}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullCanonicalUrl);

    // Open Graph & Social Cards Image (Guaranteed Absolute URL for WhatsApp, Facebook, X previews)
    const rawImage = activeBundle?.thumbnail || `${PRIMARY_DOMAIN}/social-share.png`;
    const fullOgImage = rawImage.startsWith('http') ? rawImage : `${PRIMARY_DOMAIN}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

    // Open Graph
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDescription);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', fullOgImage);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', activeBundle ? 'product' : 'website');

    // Twitter
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDescription);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', fullOgImage);

    // 4. Inject JSON-LD Structured Data
    const schemas = [
      getOrganizationSchema(config),
      getWebSiteSchema(config),
      getHowToSchema()
    ];

    if (activeBundle) {
      schemas.push(getProductSchema(activeBundle, config));
    } else if (activeNiche) {
      const collectionSchema = getCollectionPageSchema(activeNiche, bundles);
      if (collectionSchema) schemas.push(collectionSchema);
    }

    if (breadcrumbs.length > 0) {
      schemas.push(getBreadcrumbListSchema(breadcrumbs));
    }

    const effectiveFaqs = (activeNiche && Array.isArray(activeNiche.faqs) && activeNiche.faqs.length > 0)
      ? activeNiche.faqs
      : faqs;

    if (effectiveFaqs && effectiveFaqs.length > 0) {
      schemas.push(getFAQPageSchema(effectiveFaqs));
    }

    if (canonicalPath === '/' && !activeBundle && (!activeCategory || activeCategory === 'all') && !searchQuery && bundles.length > 0) {
      const itemListSchema = getFeaturedItemListSchema(bundles);
      if (itemListSchema) schemas.push(itemListSchema);
    }

    // Remove old injected JSON-LD
    const oldScripts = document.querySelectorAll('script[data-seo="cheapreels-jsonld"]');
    oldScripts.forEach(s => s.remove());

    // Inject clean structured data script
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo', 'cheapreels-jsonld');
    script.textContent = JSON.stringify(schemas);
    document.head.appendChild(script);

  }, [config, activeCategory, activeBundle, activeNiche, activePath, bundles, searchQuery, categories, faqs]);

  return null;
}
