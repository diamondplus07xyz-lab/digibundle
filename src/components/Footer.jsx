import React from 'react';
import { ShieldCheck, MessageCircle, Mail } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { isInternationalVisitor } from '../utils/geoPricing';
import { t } from '../utils/i18n';

export default function Footer({ config = {}, onOpenPolicy, onOpenCategory }) {
  const isIntl = isInternationalVisitor();
  const footerLogo = config.footerLogo || config.logo;
  const supportEmail = config.supportEmail || "reelscheap@gmail.com";
  const rawNumber = (config.whatsappNumber || '7017324978').replace(/\D/g, '');
  const tenDigit = rawNumber.slice(-10) || '7017324978';
  const whatsappDisplay = isIntl ? 'WhatsApp Support' : `WhatsApp: +91 ${tenDigit}`;
  const whatsappUrl = `https://wa.me/91${tenDigit}`;

  const handleCategoryClick = (e, catId) => {
    if (onOpenCategory) {
      onOpenCategory(catId);
    }
    const el = document.getElementById('bundles-section');
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer role="contentinfo" className="bg-slate-950 border-t border-slate-800 text-slate-300 py-12 px-4 sm:px-6 lg:px-8 shadow-2xl relative z-10">
      <div className="max-w-7xl mx-auto">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10 text-xs text-start">
          {/* Col 1: Brand & Uploadable Footer Logo */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BrandLogo 
                variant="dark" 
                customSrc={footerLogo} 
                alt={config.storeName || 'Cheap Reels'} 
                size="md" 
              />
            </div>
            <p className="text-slate-300 leading-relaxed text-xs font-medium">
              {t('aboutStoreText')}
            </p>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>100% Watermark-Free &amp; Instant Unlock</span>
            </div>
          </div>

          {/* Col 2: Categories */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
              {t('popularNiches')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li>
                <a href="#bundles-section" onClick={(e) => handleCategoryClick(e, 'all')} className="hover:text-amber-400 transition">
                  Master All-In-One Vault
                </a>
              </li>
              <li>
                <a href="#bundles-section" onClick={(e) => handleCategoryClick(e, 'fitness')} className="hover:text-amber-400 transition">
                  Gym, Fitness &amp; Motivation
                </a>
              </li>
              <li>
                <a href="#bundles-section" onClick={(e) => handleCategoryClick(e, 'devotional')} className="hover:text-amber-400 transition">
                  Sanatan &amp; Spiritual Reels
                </a>
              </li>
              <li>
                <a href="#bundles-section" onClick={(e) => handleCategoryClick(e, 'cars')} className="hover:text-amber-400 transition">
                  Luxury Cars &amp; Supercar Edits
                </a>
              </li>
              <li>
                <a href="#bundles-section" onClick={(e) => handleCategoryClick(e, 'ai')} className="hover:text-amber-400 transition">
                  AI Niches &amp; Avatars
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Support & Policy */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
              {t('customerSupport')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li>
                <button type="button" onClick={() => onOpenPolicy('refund')} className="hover:text-amber-400 transition text-start cursor-pointer">
                  {t('refundPolicy')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-amber-400 transition text-start cursor-pointer">
                  {t('termsOfService')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-amber-400 transition text-start cursor-pointer">
                  {t('privacyPolicy')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('about')} className="hover:text-amber-400 transition text-start cursor-pointer">
                  {t('aboutUs')}
                </button>
              </li>
              <li className="pt-1 flex items-center gap-1.5 font-semibold text-white">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition">
                  {whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <a href={`mailto:${supportEmail}`} className="hover:underline">{supportEmail}</a>
              </li>
            </ul>
          </div>

          {/* Col 4: Payment Apps */}
          <div className="space-y-2">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
              {t('paymentModesTitle')}
            </h4>
            <p className="text-xs text-slate-300 mb-2 font-medium">
              {isIntl ? 'Instant global checkout via international payment gateways:' : 'Instant automated checkout via all Indian UPI apps:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {isIntl ? (
                <>
                  <span className="px-2.5 py-1 bg-slate-900 text-sky-300 rounded-lg font-bold text-[11px] border border-slate-800">PayPal</span>
                  <span className="px-2.5 py-1 bg-slate-900 text-emerald-300 rounded-lg font-bold text-[11px] border border-slate-800">Visa / Mastercard</span>
                  <span className="px-2.5 py-1 bg-slate-900 text-indigo-300 rounded-lg font-bold text-[11px] border border-slate-800">Global Instant Unlock</span>
                </>
              ) : (
                <>
                  <span className="px-2.5 py-1 bg-slate-900 text-purple-300 rounded-lg font-bold text-[11px] border border-slate-800">PhonePe</span>
                  <span className="px-2.5 py-1 bg-slate-900 text-blue-300 rounded-lg font-bold text-[11px] border border-slate-800">Google Pay</span>
                  <span className="px-2.5 py-1 bg-slate-900 text-cyan-300 rounded-lg font-bold text-[11px] border border-slate-800">Paytm</span>
                  <span className="px-2.5 py-1 bg-slate-900 text-amber-300 rounded-lg font-bold text-[11px] border border-slate-800">Direct UPI QR</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright - Clean, nothing below 2026 Cheap Reels */}
        <div className="pt-8 border-t border-slate-900 text-center text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} {config.storeName || 'Cheap Reels'}. {t('allRightsReserved')}</p>
        </div>

      </div>
    </footer>
  );
}
