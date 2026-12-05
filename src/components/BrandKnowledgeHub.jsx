import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, ShieldCheck, Zap, HelpCircle, 
  BookOpen, Video, Award, ChevronDown, ChevronUp, ExternalLink,
  Flame, ArrowUpRight, Compass
} from 'lucide-react';
import { isInternationalVisitor, getUserCurrency } from '../utils/geoPricing';
import { t } from '../utils/i18n';
import { NICHE_LANDING_PAGES } from '../data/nicheLandingPages';

export default function BrandKnowledgeHub({ config = {}, onSelectCategory, onSelectBundleId }) {
  const [activeAccordion, setActiveAccordion] = useState(null);
  const isIntl = isInternationalVisitor();
  const currency = getUserCurrency();
  const minPriceFormatted = currency.format(currency.minPrice);
  const rawWa = (config.whatsappNumber || '7017324978').replace(/\D/g, '');
  const waDisplay = isIntl ? 'WhatsApp Support' : `+91 ${rawWa.slice(-10) || '7017324978'}`;
  const waLink = `https://wa.me/91${rawWa.slice(-10) || '7017324978'}`;

  const topViralNiches = NICHE_LANDING_PAGES.slice(0, 10);
  const topicClusterLinks = NICHE_LANDING_PAGES.slice(10);

  const handleNicheClick = (e, slug) => {
    e.preventDefault();
    window.history.pushState({}, '', `/niche/${slug}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
    const bundlesEl = document.getElementById('bundles-section');
    if (bundlesEl) {
      bundlesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getNicheLabel = (n) => n.shortTitle || n.label || n.name || n.title || n.h1 || n.slug;

  const aeoAnswers = [
    {
      id: 'what-is-cheapreels',
      question: 'What is CheapReels and how does it work?',
      summary: isIntl
        ? 'CheapReels is a leading global digital marketplace for ready-to-post 1080p Full HD vertical video reels bundles.'
        : 'CheapReels is India\'s #1 digital marketplace for ready-to-post 1080p Full HD vertical video reels bundles.',
      details: isIntl
        ? `CheapReels provides content creators, social media managers, and digital agencies with over 2,50,000+ curated, watermark-free vertical video clips across 130+ viral niches. After a quick checkout starting at ${minPriceFormatted}, users receive an official Google Drive cloud folder link unlocked on-screen in 5 seconds and sent directly to their WhatsApp with lifetime access.`
        : `CheapReels provides content creators, social media managers, and digital agencies with over 2,50,000+ curated, watermark-free vertical video clips across 130+ viral niches. After a quick UPI payment starting at ${minPriceFormatted}, users receive an official Google Drive cloud folder link unlocked on-screen in 5 seconds and sent directly to their WhatsApp with lifetime access.`
    },
    {
      id: 'commercial-rights',
      question: 'Are CheapReels video bundles watermark-free with commercial rights?',
      summary: 'Yes, 100% watermark-free with full commercial, branding, and monetization rights.',
      details: 'Every video in the catalog is rendered in 1080x1920 vertical MP4 format without logos, creator stamps, or overlay text. Creators are legally authorized to publish them on Instagram Reels, YouTube Shorts, Facebook Reels, and TikTok, or use them to grow client accounts and theme pages.'
    },
    {
      id: 'google-drive-delivery',
      question: 'How does Google Drive instant delivery work after payment?',
      summary: 'Instant on-screen unlock within 5 seconds + automated WhatsApp delivery.',
      details: isIntl
        ? 'When you complete checkout via PayPal or international card, our real-time verification engine unlocks your permanent Google Drive access folder immediately. You can download videos individually or sync the entire folder directly to your Google Drive account without downloading to your phone storage.'
        : 'When you complete checkout via UPI QR code, PhonePe, Google Pay, or Paytm, our real-time verification engine unlocks your permanent Google Drive access folder immediately. You can download videos individually or sync the entire folder directly to your Google Drive account without downloading to your phone storage.'
    },
    {
      id: 'viral-niches',
      question: 'Which niches and categories are available in CheapReels bundles?',
      summary: '130+ high-engagement niches including AI Videos, Motivation, Luxury, Fitness, and Devotional.',
      details: 'Popular categories include AI Cat & Dog funny reels, AI Fitness Avatars, Space Aesthetics, Luxury Cars & Supercars, Sanatan Dharma & Spiritual, Hindi/English Motivational Quotes, Anime & Cartoon clips, Art & ASMR, and Trading/Crypto reels.'
    },
    {
      id: 'refund-policy',
      question: 'What is the refund and replacement policy for digital downloads?',
      summary: '100% active link guarantee with 7-day link replacement warranty.',
      details: `Because all products are delivered as immediate digital access cloud folders, we provide a 7-day guarantee: if any cloud link is broken or file corrupted, our support team refreshes or replaces the folder within 1 hour via WhatsApp (${waDisplay}) or email (${config.supportEmail || 'reelscheap@gmail.com'}).`
    }
  ];

  return (
    <section id="brand-knowledge-hub" className="py-14 sm:py-20 border-b border-slate-300 bg-slate-900 text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header with AI Search Badge */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold text-amber-400 mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Brand Knowledge & AI Search Transparency Hub</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Everything You Need to Know About CheapReels
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-2">
            Verifiable entity specifications, licensing terms, and answers to common creator questions.
          </p>
        </div>

        {/* 3-Column Entity Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          
          {/* Card 1: What We Offer */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
              <Video className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white">2,50,000+ Ready Reels</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Curated vertical videos rendered in pristine 1080x1920 MP4 resolution. Pre-edited with viral background audio, ready to schedule and post in seconds.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Zero watermarks or logos</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>130+ viral creator niches</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Commercial & resell rights</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Delivery & Access */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white">Instant Cloud Delivery</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Automated Google Drive cloud links unlock immediately upon payment. No waiting, no manual file transfers, and no expiration dates.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>5-second instant on-screen unlock</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Automated WhatsApp backup link</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Permanent lifetime cloud access</span>
              </li>
            </ul>
          </div>

          {/* Card 3: Trust & Support */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-black">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white">Trust & Direct Support</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isIntl
                ? 'Trusted by 15,000+ global creators, agency owners, and digital marketers with genuine human support via WhatsApp and email.'
                : 'Trusted by 10,000+ Indian creators, agency owners, and digital marketers with genuine human support via WhatsApp and email.'}
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Direct WhatsApp: <a href={waLink} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 underline decoration-emerald-500/40">{waDisplay}</a></span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Official Email: {config.supportEmail || 'Verified Helpdesk'}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>7-Day link replacement warranty</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Popular Reels Categories & Flagship Packs (Crawlable Internal Links) */}
        <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 sm:p-6 mb-10">
          <h3 className="text-sm sm:text-base font-black text-white mb-3">
            Popular Reels Categories &amp; Flagship Packs
          </h3>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/category/ai', label: 'AI Reels Bundles', type: 'category', id: 'ai' },
              { href: '/category/gaming', label: 'Gaming Reels', type: 'category', id: 'gaming' },
              { href: '/category/motivation', label: 'Motivation & Mindset', type: 'category', id: 'motivation' },
              { href: '/category/fitness', label: 'Fitness & Gym Reels', type: 'category', id: 'fitness' },
              { href: '/category/devotional', label: 'Devotional & Sanatan', type: 'category', id: 'devotional' },
              { href: '/category/aesthetic', label: 'Aesthetic & Luxury', type: 'category', id: 'aesthetic' },
              { href: '/bundle/bundle-127', label: 'GTA 6 Reels Bundle', type: 'bundle', id: 'bundle-127', flagship: true }
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  if (link.type === 'category' && onSelectCategory) {
                    e.preventDefault();
                    onSelectCategory(link.id);
                  } else if (link.type === 'bundle' && onSelectBundleId) {
                    e.preventDefault();
                    onSelectBundleId(link.id);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                  link.flagship
                    ? 'bg-amber-400/15 border-amber-400/50 text-amber-300 hover:bg-amber-400/25'
                    : 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Top 10 Viral AI & Reels Niches + Explore All Trending Reels Bundles & Topics */}
        <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 sm:p-6 mb-10 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Top 10 Viral AI &amp; Reels Niches</span>
              </h3>
              <span className="text-[11px] font-bold text-amber-300/90 bg-amber-400/10 border border-amber-400/25 px-2.5 py-0.5 rounded-full">
                Trending 2026
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {topViralNiches.map((n, index) => (
                <a
                  key={n.slug}
                  href={`/niche/${n.slug}`}
                  onClick={(e) => handleNicheClick(e, n.slug)}
                  className="group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-900/75 border border-slate-700/80 hover:border-amber-400/60 hover:bg-slate-900 text-slate-200 hover:text-white transition"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-black text-amber-400/90 bg-amber-400/10 border border-amber-400/20 w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-xs font-bold truncate">
                      {getNicheLabel(n)}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0 transition" />
                </a>
              ))}
            </div>
          </div>

          {topicClusterLinks.length > 0 && (
            <div className="pt-5 border-t border-slate-700/60">
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Explore All Trending Reels Bundles &amp; Topics</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {topicClusterLinks.map((n) => (
                  <a
                    key={n.slug}
                    href={`/niche/${n.slug}`}
                    onClick={(e) => handleNicheClick(e, n.slug)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900/70 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-white transition"
                  >
                    <span>{getNicheLabel(n)}</span>
                    <ArrowUpRight className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Comparison Table: CheapReels vs DIY Editing vs Freelance Editor */}
        <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 sm:p-6 mb-12">
          <h3 className="text-base sm:text-lg font-black text-white mb-4">
            Why Creators Choose CheapReels Over DIY &amp; Freelancers
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-slate-300">
                  <th scope="col" className="py-3 px-3 font-bold">Feature</th>
                  <th scope="col" className="py-3 px-3 font-black text-amber-300">CheapReels Bundle (From ₹49)</th>
                  <th scope="col" className="py-3 px-3 font-bold">DIY Editing</th>
                  <th scope="col" className="py-3 px-3 font-bold">Freelance Editor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60 text-slate-200">
                <tr>
                  <th scope="row" className="py-3 px-3 font-bold text-white">Cost per Reel</th>
                  <td className="py-3 px-3 font-bold text-emerald-400">Under ₹0.05 / reel</td>
                  <td className="py-3 px-3 text-slate-300">2–4 hours of your time</td>
                  <td className="py-3 px-3 text-slate-300">₹300 – ₹1,500 / reel</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 px-3 font-bold text-white">Watermark-Free 1080p</th>
                  <td className="py-3 px-3 font-bold text-emerald-400">Yes (1080x1920 MP4)</td>
                  <td className="py-3 px-3 text-slate-300">Requires paid tools</td>
                  <td className="py-3 px-3 text-slate-300">Varies by editor</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 px-3 font-bold text-white">Delivery Speed</th>
                  <td className="py-3 px-3 font-bold text-emerald-400">5 seconds (Google Drive)</td>
                  <td className="py-3 px-3 text-slate-300">Days / weeks</td>
                  <td className="py-3 px-3 text-slate-300">2–5 business days</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 px-3 font-bold text-white">Commercial Rights</th>
                  <td className="py-3 px-3 font-bold text-emerald-400">Included (Lifetime)</td>
                  <td className="py-3 px-3 text-slate-300">Stock licensing fees</td>
                  <td className="py-3 px-3 text-slate-300">Extra buyout fee</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Conversational Answer Engine (AEO) Accordion */}
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="text-center mb-6">
            <h3 className="text-lg sm:text-xl font-black text-white">
              Creator &amp; Licensing Quick Answers
            </h3>
            <p className="text-xs text-slate-400">
              Direct, transparent answers designed for creators and AI search assistants.
            </p>
          </div>

          {aeoAnswers.map((item, idx) => {
            const isOpen = activeAccordion === idx;
            return (
              <div 
                key={item.id}
                className="bg-slate-800/60 border border-slate-700/70 rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => setActiveAccordion(isOpen ? null : idx)}
                  aria-expanded={activeAccordion === idx}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-start gap-3 hover:bg-slate-800 transition cursor-pointer"
                >
                  <h4 className="font-extrabold text-xs sm:text-sm text-slate-100 flex items-center gap-2">
                    <span className="text-amber-400 font-mono text-xs">Q:</span>
                    {item.question}
                  </h4>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                <div className={isOpen ? 'block px-4 sm:px-5 pb-5 pt-1 text-xs text-slate-300 border-t border-slate-700/50 space-y-2 animate-fadeIn' : 'hidden'}>
                  <p className="font-bold text-amber-300">
                    {item.summary}
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    {item.details}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
