import React, { useState, useEffect } from 'react';
import { X, Search, PackageCheck, FolderOpen, ExternalLink, Calendar, AlertCircle, Clock, MessageCircle, Shield, LogOut, CheckCircle2 } from 'lucide-react';
import { maskPhoneNumber } from '../utils/security';
import { clearCustomerSession } from '../utils/sessionManager';
import { t } from '../utils/i18n';
import { isInternationalVisitor, getUserCurrency } from '../utils/geoPricing';

export default function MyOrdersModal({ isOpen, onClose, orders = [], onUserLogout, whatsappNumber }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState('');
  const [localOrders, setLocalOrders] = useState(orders);

  useEffect(() => {
    setLocalOrders(orders || []);
  }, [orders, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCustomerLogout = () => {
    clearCustomerSession();
    try {
      localStorage.removeItem('cheap_reels_orders');
    } catch (e) {}
    setLocalOrders([]);
    setQuery('');
    setSearched(false);
    setLogoutMessage('Customer session cleared and logged out securely.');
    if (onUserLogout) {
      onUserLogout();
    }
    setTimeout(() => {
      setLogoutMessage('');
    }, 3000);
  };

  const filteredOrders = localOrders.filter(order => {
    if (!query.trim()) return false;
    const q = query.trim().toLowerCase();
    return (
      (order.whatsapp && order.whatsapp.includes(q)) ||
      (order.email && order.email.toLowerCase().includes(q)) ||
      (order.id && order.id.toLowerCase().includes(q)) ||
      (order.utr && order.utr.toLowerCase().includes(q))
    );
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-orders-modal-title"
        className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5 text-start">
            <PackageCheck className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <h3 id="my-orders-modal-title" className="text-lg font-black text-white">{t('findMyOrders')}</h3>
              <p className="text-xs text-slate-400">{t('trackOrdersSubtitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCustomerLogout}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              title="Clear customer session and order tracking on this device"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('signOut')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Logout Toast Notification */}
        {logoutMessage && (
          <div className="px-5 py-2.5 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{logoutMessage}</span>
          </div>
        )}

        {/* Search Input */}
        <div className="p-5 border-b border-slate-800">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter your WhatsApp Number, UTR, or Order ID"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearched(false);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl ps-10 pe-4 py-2.5 text-xs sm:text-sm text-white text-start placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-[#FFB701] to-[#FF800B] text-slate-950 font-black rounded-xl text-xs sm:text-sm transition"
            >
              {t('searchBtn')}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {searched && filteredOrders.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-2" />
              <p className="font-semibold text-slate-300">No orders found for this search</p>
              <p className="text-xs text-slate-500 mt-1">
                Make sure you typed the exact WhatsApp number or UTR used during purchase.
              </p>
            </div>
          ) : !searched && localOrders.length > 0 ? (
            <div className="text-start">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                {t('recentOrders')} ({localOrders.length})
              </p>
              <div className="space-y-3">
                {localOrders.map((order) => (
                  <OrderItemCard key={order.id} order={order} whatsappNumber={whatsappNumber} />
                ))}
              </div>
            </div>
          ) : searched && filteredOrders.length > 0 ? (
            <div className="space-y-3 text-start">
              {filteredOrders.map((order) => (
                <OrderItemCard key={order.id} order={order} whatsappNumber={whatsappNumber} />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-slate-400">
              <PackageCheck className="w-12 h-12 text-slate-600 mx-auto mb-2" />
              <p className="font-semibold text-slate-300">Enter your details to find your reels</p>
              <p className="text-xs text-slate-500 mt-1">
                Your order history and Drive link status are accessible here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderItemCard({ order, whatsappNumber }) {
  const isIntl = isInternationalVisitor();
  const currency = getUserCurrency();
  const isPending = order.status === 'PENDING_VERIFICATION' || order.driveLinkUnlocked === false;
  const raw = (whatsappNumber || '7017324978').replace(/\D/g, '');
  const cleanPhone = raw.length === 10 ? `91${raw}` : (raw || '917017324978');
  const whatsappDisplay = !isIntl && cleanPhone.startsWith('91') && cleanPhone.length === 12
    ? `+91 ${cleanPhone.slice(2)}`
    : `+${cleanPhone}`;
  const whatsappUrl = order.whatsappUrl || `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello, my order is ${order.id} and UTR is ${order.utr}. Please verify and send my Google Drive link.`)}`;

  const isUsd = order.currency === 'USD' || Boolean(order.usdAmount);
  const rawTotal = order.total ?? order.amount ?? currency.minPrice;
  const displayAmount = isUsd
    ? `$${order.usdAmount || rawTotal} USD`
    : isIntl
      ? currency.format(rawTotal)
      : `₹${rawTotal}`;

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3 text-start">
      <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-amber-400">#{order.id}</span>
          {order.whatsapp && (
            <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {maskPhoneNumber(order.whatsapp)}
            </span>
          )}
        </div>
        <span className="text-slate-400 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(order.date).toLocaleDateString()}
        </span>
      </div>

      <div>
        <p className="text-xs font-bold text-white mb-1">
          {order.items.length} {order.items.length === 1 ? t('bundleSingular') : t('bundlesPlural')} ({displayAmount}):
        </p>
        <ul className="text-xs text-slate-300 list-disc ps-4 space-y-0.5">
          {order.items.map((it, idx) => (
            <li key={idx} className="truncate">
              {it.title} ({it.clipCount})
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-2 border-t border-slate-800/60">
        {isPending ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              <Clock className="w-3 h-3 animate-pulse" /> UTR Verification Pending
            </span>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-400 font-bold text-xs rounded-lg border border-emerald-500/30 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isIntl ? 'Verify on WhatsApp' : `Verify on WhatsApp (${whatsappDisplay})`}</span>
            </a>
          </div>
        ) : (
          <div className="space-y-2 w-full">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Payment Verified
              </span>
              {order.items.length === 1 && (
                <a
                  href={order.items[0]?.driveLink || "https://drive.google.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold text-xs rounded-lg border border-emerald-500/30 transition"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Open Drive</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {order.items.length > 1 && (
              <div className="pt-2 border-t border-slate-800/60 flex flex-col gap-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400">Google Drive Folders:</span>
                <div className="flex flex-wrap gap-2">
                  {order.items.map((it, idx) => (
                    <a
                      key={idx}
                      href={it.driveLink || "https://drive.google.com"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-[11px] rounded-lg border border-emerald-500/25 transition truncate max-w-full"
                    >
                      <FolderOpen className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span className="truncate">{it.title?.split('–')[0]?.trim() || `Bundle ${idx + 1}`}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
