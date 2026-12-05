import React from 'react';
import { Check, ArrowRight, Download, MessageCircle, ShoppingBag } from 'lucide-react';
import { isInternationalVisitor, getUserCurrency } from '../utils/geoPricing';
import { t } from '../utils/i18n';

export default function Hero({ onClaimMegaDeal, onScrollToCatalog, masterVaultThumbnail, config = {} }) {
  const isIntl = isInternationalVisitor();
  const currency = getUserCurrency();
  const minPriceFormatted = currency.format(currency.minPrice);
  const masterPriceFormatted = currency.format(currency.masterPrice);
  const masterOriginalFormatted = currency.format(currency.masterOriginal);
  const masterDiscount = Math.round(((currency.masterOriginal - currency.masterPrice) / currency.masterOriginal) * 100);

  const isDefaultVault =
    !masterVaultThumbnail ||
    masterVaultThumbnail.includes('sheru-bhai') ||
    masterVaultThumbnail.includes('special-offer');
  const vaultImg = isDefaultVault ? null : masterVaultThumbnail;
  const rawSupport = (config?.whatsappNumber || '7017324978').replace(/\D/g, '');
  const tenDigit = rawSupport.slice(-10) || '7017324978';
  const supportPhone = isIntl ? 'WhatsApp Support' : `+91 ${tenDigit}`;
  const whatsappUrl = `https://wa.me/91${tenDigit}`;

  return (
    <section className="relative pt-8 pb-12 sm:pt-14 sm:pb-16 border-b border-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column - Hero Headline & Bullet Points */}
          <div className="lg:col-span-7 text-start">
            
            {/* Top clean pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-xs font-bold text-white mb-5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('instantCloudAccess')} · {t('heroBadge')}</span>
            </div>

            {/* Main Headline - Reels Bundles highlighted with Yellow */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 leading-[1.15] mb-3">
              {t('heroTitle1')}{' '}
              <span className="bg-yellow-300 text-slate-950 px-2.5 py-0.5 rounded-xl shadow-xs inline-block">
                {t('heroTitle2')}
              </span>
              <br />
              <span className="text-slate-900 underline decoration-rose-500 decoration-wavy decoration-2">
                {t('heroTitle3')}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 font-medium mb-5 max-w-2xl leading-relaxed">
              {t('heroSubtitle')}
            </p>

            {/* Clean Value Propositions */}
            <ul className="space-y-2.5 mb-8 text-xs sm:text-sm text-slate-900 font-semibold">
              <li className="flex items-center gap-2.5 bg-white/95 px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                </span>
                <span>{t('hdVerticalVideo')} (9:16) · {t('noWatermark')}</span>
              </li>
              <li className="flex items-center gap-2.5 bg-white/95 px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                </span>
                <span>{t('instantAccessGuaranteed')}</span>
              </li>
              <li className="flex items-center gap-2.5 bg-white/95 px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
                </span>
                <span>{t('startingAt')} {minPriceFormatted} • {t('lifetimeAccess')}</span>
              </li>
              <li className="flex items-center gap-2.5 bg-white/95 px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-3.5 h-3.5 text-purple-600" />
                </span>
                <span>{t('support')}: <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-slate-950 font-black hover:text-purple-600 transition underline decoration-purple-300 underline-offset-2">{supportPhone}</a></span>
              </li>
            </ul>

            {/* Desktop & Mobile Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                data-action="claim-master-vault"
                data-price={currency.masterPrice}
                onClick={onClaimMegaDeal}
                aria-label={`${t('getMasterPack')} (${masterPriceFormatted})`}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-950 hover:bg-black text-white font-extrabold rounded-xl text-sm shadow-md flex items-center justify-center gap-2 transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="whitespace-normal">{t('getMasterPack')} ({masterPriceFormatted})</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </button>

              <button
                data-action="browse-catalog"
                onClick={onScrollToCatalog}
                aria-label="Scroll down to browse all reels bundles"
                className="w-full sm:w-auto px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl text-sm border border-slate-300 shadow-xs transition cursor-pointer text-center"
              >
                {t('exploreCatalog')}
              </button>
            </div>
          </div>

          {/* Right Column - Master Vault Card (Zero Text On Top Of Thumbnail) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-5 sm:p-7 text-slate-900 shadow-xl border border-slate-200 relative">
              
              {/* Clean Photo Container: Never render conflicting ₹99 special-offer.webp on Master Vault */}
              <div className="w-full h-52 sm:h-60 bg-slate-950 rounded-2xl overflow-hidden mb-4 border border-amber-400/30 flex items-center justify-center relative">
                {vaultImg ? (
                  <>
                    <img
                      src={vaultImg}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      width={480}
                      height={360}
                      className="hidden sm:block absolute inset-0 w-full h-full object-cover blur-md scale-125 opacity-40 pointer-events-none"
                    />
                    <img
                      src={vaultImg}
                      alt={t('bestsellerVault')}
                      loading="lazy"
                      decoding="async"
                      width={480}
                      height={360}
                      className="relative max-w-full max-h-full object-contain z-10 transition-transform duration-300 hover:scale-105"
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/80 flex flex-col items-center justify-center p-5 text-center relative">
                    <div className="absolute -top-10 -end-10 w-36 h-36 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -start-10 w-36 h-36 bg-orange-500/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                        {t('bestsellerVault')}
                      </span>
                      <div className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
                        2,00,000+
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-200">
                        {t('hdVerticalVideo')} · {t('noWatermark')}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                        <Download className="w-3.5 h-3.5" />
                        {t('instantCloudAccess')}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Title & Info Below Photo (Never on top) */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                  {t('bestsellerVault')}
                </span>
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0">
                  <Download className="w-3.5 h-3.5 text-blue-600" /> {t('instantCloudAccess')}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mb-1 text-start">
                {t('bestsellerVault')}
              </h2>
              <p className="text-xs text-slate-700 mb-4 leading-relaxed font-medium text-start">
                {t('heroBadge')} · {t('lifetimeAccess')}
              </p>

              {/* Price comparison box */}
              <div className="bg-slate-50 rounded-2xl p-3.5 mb-4 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 block">
                    {t('bestsellerVault')}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-950">{masterPriceFormatted}</span>
                    <span className="text-xs font-semibold text-slate-600 line-through">{masterOriginalFormatted}</span>
                  </div>
                </div>
                <div className="bg-emerald-700 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg">
                  {masterDiscount}% {t('off')}
                </div>
              </div>

              {/* Action Buttons */}
              <button
                data-action="claim-master-vault"
                data-price={currency.masterPrice}
                onClick={onClaimMegaDeal}
                aria-label={`${t('getMasterPack')} (${masterPriceFormatted})`}
                className="w-full py-3 px-5 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 active:scale-95 text-slate-950 font-black rounded-xl text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 fill-slate-950 shrink-0" />
                <span>{t('getMasterPack')} ({masterPriceFormatted})</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </button>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
