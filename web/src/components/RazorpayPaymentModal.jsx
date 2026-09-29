import React, { useState, useEffect } from 'react';
import { 
  X, ShieldCheck, CheckCircle2, ChevronRight, Lock, 
  Smartphone, QrCode, CreditCard, Landmark, Wallet, 
  Banknote, ArrowLeft, RefreshCw, Check, Sparkles
} from 'lucide-react';
import { 
  GPayIcon, PhonePeIcon, PaytmIcon, BhimIcon, PayPalIcon, 
  AmazonPayIcon, CredIcon, WhatsAppPayIcon, UpiIcon,
  VisaIcon, MastercardIcon, RupayIcon, 
  SbiIcon, HdfcIcon, IciciIcon, AxisIcon, KotakIcon, RazorpayBadge 
} from './PaymentBrandIcons';

export const RazorpayPaymentModal = ({
  isOpen,
  onClose,
  totalAmount = 850,
  orderData = {},
  customerPhone = '+91 87990 71304',
  onPaymentSuccess
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('recommended'); // 'recommended' | 'upi' | 'cards' | 'netbanking' | 'wallet' | 'cash'
  const [selectedApp, setSelectedApp] = useState(null); // 'gpay' | 'phonepe' | 'paytm' | 'bhim' | 'paypal' | 'amazonpay' | null
  const [redirectOverlay, setRedirectOverlay] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [qrTimerSeconds, setQrTimerSeconds] = useState(718); // 11:58
  const [redirectTimerSeconds, setRedirectTimerSeconds] = useState(299); // 04:59
  const [upiIdInput, setUpiIdInput] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('sbi');
  const [selectedWallet, setSelectedWallet] = useState('paytm');

  // QR Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setQrTimerSeconds(prev => (prev > 0 ? prev - 1 : 720));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Redirect Timer countdown
  useEffect(() => {
    let timer = null;
    if (redirectOverlay) {
      setRedirectTimerSeconds(299);
      timer = setInterval(() => {
        setRedirectTimerSeconds(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [redirectOverlay]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Launch App or Redirect
  const handleSelectUpiApp = (appKey) => {
    setSelectedApp(appKey);
    setRedirectOverlay(true);

    // Deep link UPI URI scheme attempt (Supported on mobile and Windows UPI handlers)
    const upiUri = `upi://pay?pa=rapidrepair.escrow@okaxis&pn=RapidRepair&am=${totalAmount}&cu=INR&tn=RapidRepair_${orderData.bookingId || 'Bill'}`;
    try {
      if (typeof window !== 'undefined' && window.navigator.userAgent.match(/Android|iPhone|iPad|iPod|Mobile/i)) {
        window.location.href = upiUri;
      }
    } catch (e) {}
  };

  // Confirm and complete payment
  const handleFinalizePayment = (paymentMethodLabel) => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setRedirectOverlay(false);
      if (onPaymentSuccess) {
        onPaymentSuccess(paymentMethodLabel);
      }
    }, 1200);
  };

  // App Metadata Helper
  const getAppMetadata = (appKey) => {
    switch (appKey) {
      case 'gpay':
        return {
          name: 'Google Pay',
          icon: <GPayIcon className="w-12 h-12" />,
          vpa: 'test@okicici',
          bg: 'bg-white',
          themeColor: 'text-blue-500'
        };
      case 'phonepe':
        return {
          name: 'PhonePe',
          icon: <PhonePeIcon className="w-12 h-12" />,
          vpa: 'rapidrepair@ybl',
          bg: 'bg-purple-900',
          themeColor: 'text-purple-400'
        };
      case 'paytm':
        return {
          name: 'Paytm UPI',
          icon: <PaytmIcon className="w-14 h-12" />,
          vpa: 'rapidrepair@paytm',
          bg: 'bg-[#002970]',
          themeColor: 'text-cyan-400'
        };
      case 'amazonpay':
        return {
          name: 'Amazon Pay',
          icon: <AmazonPayIcon className="w-14 h-10" />,
          vpa: 'rapidrepair@apl',
          bg: 'bg-[#232f3e]',
          themeColor: 'text-amber-400'
        };
      case 'whatsapp':
        return {
          name: 'WhatsApp Pay',
          icon: <WhatsAppPayIcon className="w-12 h-12" />,
          vpa: 'rapidrepair@waaxis',
          bg: 'bg-green-900',
          themeColor: 'text-green-400'
        };
      case 'cred':
        return {
          name: 'CRED Pay',
          icon: <CredIcon className="w-12 h-12" />,
          vpa: 'rapidrepair@cred',
          bg: 'bg-black',
          themeColor: 'text-white'
        };
      case 'bhim':
        return {
          name: 'BHIM UPI',
          icon: <BhimIcon className="w-12 h-12" />,
          vpa: 'rapidrepair@upi',
          bg: 'bg-white',
          themeColor: 'text-emerald-500'
        };
      case 'paypal':
        return {
          name: 'PayPal',
          icon: <PayPalIcon className="w-12 h-12" />,
          vpa: 'rapidrepair-intl@paypal',
          bg: 'bg-[#003087]',
          themeColor: 'text-blue-400'
        };
      default:
        return {
          name: 'Google Pay',
          icon: <GPayIcon className="w-12 h-12" />,
          vpa: 'test@okicici',
          bg: 'bg-white',
          themeColor: 'text-blue-500'
        };
    }
  };

  const currentAppMeta = getAppMetadata(selectedApp);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      
      {/* Razorpay Outer Container */}
      <div className="bg-[#0b101b] border border-zinc-700/60 rounded-3xl w-full max-w-4xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col relative text-zinc-100 max-h-[92vh]">
        
        {/* TOP BAR / RAZORPAY HEADER */}
        <div className="bg-[#0f172a] border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-black text-sm">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-header font-bold text-sm text-white">Rapid Repair Payment Gateway</h3>
                <span className="text-[10px] bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono px-2 py-0.5 rounded-full font-bold">
                  RBI SECURED
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Order #{orderData.bookingId || 'RR-8921'} • Instant Multi-Channel Settlement</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <RazorpayBadge className="hidden sm:inline-flex" />
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MAIN BODY: 2 COLUMN RAZORPAY LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-y-auto min-h-[460px]">
          
          {/* LEFT SIDEBAR: PRICE SUMMARY & PAYMENT METHODS */}
          <div className="md:col-span-4 bg-[#0a0f1d] border-r border-zinc-800 p-5 flex flex-col justify-between">
            <div className="flex flex-col gap-4">
              
              {/* Price Summary Card */}
              <div className="bg-gradient-to-br from-blue-950/40 to-slate-900 border border-blue-500/30 rounded-2xl p-4 flex flex-col gap-2">
                <span className="text-[11px] font-bold uppercase text-zinc-400 tracking-wider">Price Summary</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black font-mono text-white">₹{totalAmount}.00</span>
                  <span className="text-[11px] text-zinc-400">INR</span>
                </div>

                <div className="bg-black/40 border border-zinc-800/80 rounded-xl p-2.5 flex items-center justify-between text-[11px] text-zinc-300">
                  <div className="flex items-center gap-1.5 truncate">
                    <Smartphone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">{customerPhone}</span>
                  </div>
                  <span className="text-emerald-400 font-bold text-[10px]">Verified</span>
                </div>
              </div>

              {/* Navigation Menu Options */}
              <div className="flex flex-col gap-1 text-xs">
                
                <button
                  type="button"
                  onClick={() => setActiveTab('recommended')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'recommended'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Recommended & UPI</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('upi')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'upi'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    <span>UPI Apps / ID</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <GPayIcon className="w-3.5 h-3.5" />
                    <PhonePeIcon className="w-3.5 h-3.5" />
                    <PaytmIcon className="w-3.5 h-3.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cards')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'cards'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-4 h-4 text-blue-400" />
                    <span>Cards (Debit / Credit)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <VisaIcon className="w-5 h-3" />
                    <MastercardIcon className="w-5 h-3" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('netbanking')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'netbanking'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Landmark className="w-4 h-4 text-cyan-400" />
                    <span>Netbanking</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <SbiIcon className="w-3.5 h-3.5" />
                    <HdfcIcon className="w-3.5 h-3.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('wallet')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'wallet'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Wallet className="w-4 h-4 text-purple-400" />
                    <span>Wallets & PayPal</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <PaytmIcon className="w-3.5 h-3.5" />
                    <PayPalIcon className="w-3.5 h-3.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cash')}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                    activeTab === 'cash'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                      : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Banknote className="w-4 h-4 text-emerald-400" />
                    <span>Cash on Doorstep</span>
                  </div>
                  <span className="text-[10px] text-zinc-400">Offline</span>
                </button>

              </div>
            </div>

            {/* Bottom Trust Badge */}
            <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center gap-2 text-[10px] text-zinc-400">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>256-Bit SSL Encrypted Escrow by Razorpay</span>
            </div>
          </div>

          {/* RIGHT CONTENT PANEL: DYNAMIC PAYMENT TABS */}
          <div className="md:col-span-8 p-6 flex flex-col justify-between bg-[#0e1424]">
            
            {/* 1. RECOMMENDED & UPI VIEW */}
            {(activeTab === 'recommended' || activeTab === 'upi') && (
              <div className="flex flex-col gap-6">
                
                {/* QR Section */}
                <div className="bg-black/50 border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5 justify-between">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">UPI QR Code</span>
                      <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                        ⏱️ {formatTime(qrTimerSeconds)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 max-w-xs">
                      Scan this QR code using any UPI App (Google Pay, PhonePe, Paytm, BHIM) to settle ₹{totalAmount}.00 instantly.
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <GPayIcon className="w-5 h-5" />
                      <PhonePeIcon className="w-5 h-5" />
                      <PaytmIcon className="w-5 h-5" />
                      <BhimIcon className="w-5 h-5" />
                      <AmazonPayIcon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* High Quality Vector QR Code */}
                  <div className="bg-white p-3 rounded-2xl shadow-xl flex flex-col items-center gap-1 shrink-0">
                    <div className="w-32 h-32 relative flex items-center justify-center">
                      <svg className="w-full h-full" viewBox="0 0 100 100" fill="black">
                        {/* Realistic QR pattern */}
                        <rect width="100" height="100" fill="white" />
                        {/* Top-left corner */}
                        <rect x="5" y="5" width="26" height="26" fill="black" />
                        <rect x="8" y="8" width="20" height="20" fill="white" />
                        <rect x="11" y="11" width="14" height="14" fill="black" />
                        {/* Top-right corner */}
                        <rect x="69" y="5" width="26" height="26" fill="black" />
                        <rect x="72" y="8" width="20" height="20" fill="white" />
                        <rect x="75" y="11" width="14" height="14" fill="black" />
                        {/* Bottom-left corner */}
                        <rect x="5" y="69" width="26" height="26" fill="black" />
                        <rect x="8" y="72" width="20" height="20" fill="white" />
                        <rect x="11" y="75" width="14" height="14" fill="black" />
                        {/* QR data blocks */}
                        <rect x="36" y="8" width="8" height="8" fill="black" />
                        <rect x="48" y="8" width="8" height="8" fill="black" />
                        <rect x="36" y="20" width="8" height="8" fill="black" />
                        <rect x="52" y="20" width="8" height="8" fill="black" />
                        <rect x="8" y="36" width="8" height="8" fill="black" />
                        <rect x="20" y="36" width="8" height="8" fill="black" />
                        <rect x="8" y="52" width="8" height="8" fill="black" />
                        <rect x="20" y="52" width="8" height="8" fill="black" />
                        <rect x="36" y="36" width="28" height="28" fill="black" />
                        <rect x="40" y="40" width="20" height="20" fill="white" />
                        <rect x="44" y="44" width="12" height="12" fill="#d50000" />
                        <rect x="69" y="36" width="8" height="8" fill="black" />
                        <rect x="85" y="36" width="8" height="8" fill="black" />
                        <rect x="77" y="48" width="8" height="8" fill="black" />
                        <rect x="69" y="60" width="8" height="8" fill="black" />
                        <rect x="85" y="60" width="8" height="8" fill="black" />
                        <rect x="36" y="69" width="8" height="8" fill="black" />
                        <rect x="48" y="69" width="8" height="8" fill="black" />
                        <rect x="36" y="85" width="8" height="8" fill="black" />
                        <rect x="48" y="85" width="8" height="8" fill="black" />
                        <rect x="69" y="77" width="8" height="8" fill="black" />
                        <rect x="85" y="77" width="8" height="8" fill="black" />
                        <rect x="77" y="85" width="8" height="8" fill="black" />
                      </svg>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFinalizePayment('UPI QR Instant Scan')}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition underline cursor-pointer"
                    >
                      Simulate QR Scanned →
                    </button>
                  </div>
                </div>

                {/* Popular UPI Apps list matching Fig 6.1.1.13 */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                    Recommended UPI Options
                  </span>

                  {/* Google Pay */}
                  <button
                    type="button"
                    onClick={() => handleSelectUpiApp('gpay')}
                    className="p-3.5 bg-black/40 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/50 rounded-2xl flex items-center justify-between transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md">
                        <GPayIcon className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white group-hover:text-blue-400 transition">UPI - Google Pay</span>
                          <span className="text-[9px] bg-blue-950 border border-blue-500/40 text-blue-300 font-bold px-1.5 py-0.2 rounded">Fastest</span>
                        </div>
                        <span className="text-[11px] text-zinc-400">Pay directly via your Google Pay App</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition" />
                  </button>

                  {/* PhonePe */}
                  <button
                    type="button"
                    onClick={() => handleSelectUpiApp('phonepe')}
                    className="p-3.5 bg-black/40 hover:bg-zinc-800/80 border border-zinc-800 hover:border-purple-500/50 rounded-2xl flex items-center justify-between transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-900 flex items-center justify-center shadow-md">
                        <PhonePeIcon className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white group-hover:text-purple-400 transition">UPI - PhonePe</span>
                          <span className="text-[9px] bg-purple-950 border border-purple-500/40 text-purple-300 font-bold px-1.5 py-0.2 rounded">Popular</span>
                        </div>
                        <span className="text-[11px] text-zinc-400">Direct transfer via PhonePe UPI</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition" />
                  </button>

                  {/* Paytm */}
                  <button
                    type="button"
                    onClick={() => handleSelectUpiApp('paytm')}
                    className="p-3.5 bg-black/40 hover:bg-zinc-800/80 border border-zinc-800 hover:border-cyan-500/50 rounded-2xl flex items-center justify-between transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#002970] flex items-center justify-center shadow-md">
                        <PaytmIcon className="w-7 h-6" />
                      </div>
                      <div className="text-left">
                        <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition block">UPI - Paytm</span>
                        <span className="text-[11px] text-zinc-400">Pay using Paytm UPI or Wallet</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition" />
                  </button>

                  {/* Amazon Pay */}
                  <button
                    type="button"
                    onClick={() => handleSelectUpiApp('amazonpay')}
                    className="p-3.5 bg-black/40 hover:bg-zinc-800/80 border border-zinc-800 hover:border-amber-500/50 rounded-2xl flex items-center justify-between transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#232f3e] flex items-center justify-center shadow-md">
                        <AmazonPayIcon className="w-7 h-6" />
                      </div>
                      <div className="text-left">
                        <span className="text-xs font-bold text-white group-hover:text-amber-400 transition block">UPI - Amazon Pay</span>
                        <span className="text-[11px] text-zinc-400">Pay directly via Amazon Pay Balance or UPI</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition" />
                  </button>

                  {/* Other Popular UPI Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectUpiApp('bhim')}
                      className="p-2.5 bg-black/40 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center p-0.5 shadow-sm">
                        <BhimIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-white">BHIM UPI</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectUpiApp('whatsapp')}
                      className="p-2.5 bg-black/40 hover:bg-zinc-800 border border-zinc-800 hover:border-green-500/50 rounded-2xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#25D366] flex items-center justify-center p-0.5 shadow-sm">
                        <WhatsAppPayIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-white">WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectUpiApp('cred')}
                      className="p-2.5 bg-black/40 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-400/50 rounded-2xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-black border border-zinc-700 flex items-center justify-center p-0.5 shadow-sm">
                        <CredIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-white">CRED Pay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectUpiApp('paypal')}
                      className="p-2.5 bg-black/40 hover:bg-zinc-800 border border-zinc-800 hover:border-blue-400/50 rounded-2xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#003087] flex items-center justify-center p-0.5 shadow-sm">
                        <PayPalIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-white">PayPal</span>
                    </button>
                  </div>

                  {/* Manual UPI ID Input */}
                  <div className="mt-2 p-3.5 bg-black/30 border border-zinc-800/80 rounded-2xl flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Or Enter Any UPI ID (VPA)</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. mobileNumber@okaxis"
                        value={upiIdInput}
                        onChange={(e) => setUpiIdInput(e.target.value)}
                        className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white flex-1 focus:outline-none focus:border-blue-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleSelectUpiApp('gpay')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        Verify & Pay
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 2. CARDS TAB VIEW */}
            {activeTab === 'cards' && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Debit / Credit Cards</h4>
                  <div className="flex items-center gap-1.5">
                    <VisaIcon className="w-6 h-4" />
                    <MastercardIcon className="w-6 h-4" />
                    <RupayIcon className="w-6 h-4" />
                  </div>
                </div>

                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="text-zinc-400 font-bold">Card Number</label>
                    <input
                      type="text"
                      placeholder="4532 •••• •••• 8921"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="bg-black/50 border border-zinc-750 rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-zinc-400 font-bold">Valid Thru (MM/YY)</label>
                      <input
                        type="text"
                        placeholder="10/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="bg-black/50 border border-zinc-750 rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-zinc-400 font-bold">CVV / CVC</label>
                      <input
                        type="password"
                        maxLength="4"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="bg-black/50 border border-zinc-750 rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-zinc-400 font-bold">Name on Card</label>
                    <input
                      type="text"
                      placeholder="Karan Sharma"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="bg-black/50 border border-zinc-750 rounded-xl p-3 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-zinc-400 text-[11px] cursor-pointer mt-1">
                    <input type="checkbox" defaultChecked className="rounded accent-blue-600" />
                    <span>Securely save this card as per RBI tokenization guidelines</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleFinalizePayment('Credit / Debit Card (Tokenized)')}
                    disabled={isProcessing}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold text-xs transition shadow-lg mt-2 cursor-pointer"
                  >
                    {isProcessing ? 'Verifying with Bank...' : `Pay ₹${totalAmount}.00 Securely`}
                  </button>
                </div>
              </div>
            )}

            {/* 3. NETBANKING TAB VIEW */}
            {activeTab === 'netbanking' && (
              <div className="flex flex-col gap-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Select Your Bank</h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'sbi', name: 'State Bank of India', icon: <SbiIcon className="w-6 h-6" /> },
                    { id: 'hdfc', name: 'HDFC Bank', icon: <HdfcIcon className="w-6 h-6" /> },
                    { id: 'icici', name: 'ICICI Bank', icon: <IciciIcon className="w-6 h-6" /> },
                    { id: 'axis', name: 'Axis Bank', icon: <AxisIcon className="w-6 h-6" /> },
                    { id: 'kotak', name: 'Kotak Bank', icon: <KotakIcon className="w-6 h-6" /> },
                    { id: 'other', name: 'Other 50+ Banks', icon: <Landmark className="w-6 h-6 text-zinc-400" /> },
                  ].map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBank(b.id)}
                      className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition cursor-pointer text-center ${
                        selectedBank === b.id
                          ? 'bg-blue-950/60 border-blue-500 text-white shadow-md'
                          : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                      }`}
                    >
                      {b.icon}
                      <span className="text-[11px] font-bold">{b.name}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleFinalizePayment(`Netbanking (${selectedBank.toUpperCase()})`)}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold text-xs transition shadow-lg mt-4 cursor-pointer"
                >
                  {isProcessing ? 'Redirecting to Bank Portal...' : `Proceed to Pay ₹${totalAmount}.00`}
                </button>
              </div>
            )}

            {/* 4. WALLET & PAYPAL TAB VIEW */}
            {activeTab === 'wallet' && (
              <div className="flex flex-col gap-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Digital Wallets & Global Gateways</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedWallet('paytm')}
                    className={`p-4 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                      selectedWallet === 'paytm' ? 'bg-cyan-950/40 border-cyan-500 text-white' : 'bg-black/40 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <PaytmIcon className="w-8 h-7" />
                      <div className="text-left">
                        <span className="text-xs font-bold text-white block">Paytm Wallet</span>
                        <span className="text-[10px] text-zinc-400">Linked Balance: ₹1,450.00</span>
                      </div>
                    </div>
                    {selectedWallet === 'paytm' && <Check className="w-4 h-4 text-cyan-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedWallet('paypal')}
                    className={`p-4 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                      selectedWallet === 'paypal' ? 'bg-blue-950/40 border-blue-500 text-white' : 'bg-black/40 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <PayPalIcon className="w-8 h-7" />
                      <div className="text-left">
                        <span className="text-xs font-bold text-white block">PayPal Express</span>
                        <span className="text-[10px] text-zinc-400">Global cards & balance</span>
                      </div>
                    </div>
                    {selectedWallet === 'paypal' && <Check className="w-4 h-4 text-blue-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedWallet('amazonpay')}
                    className={`p-4 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                      selectedWallet === 'amazonpay' ? 'bg-amber-950/40 border-amber-500 text-white' : 'bg-black/40 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <AmazonPayIcon className="w-8 h-7" />
                      <div className="text-left">
                        <span className="text-xs font-bold text-white block">Amazon Pay</span>
                        <span className="text-[10px] text-zinc-400">Instant one-click checkout</span>
                      </div>
                    </div>
                    {selectedWallet === 'amazonpay' && <Check className="w-4 h-4 text-amber-400" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleFinalizePayment(`Digital Wallet (${selectedWallet.toUpperCase()})`)}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold text-xs transition shadow-lg mt-4 cursor-pointer"
                >
                  {isProcessing ? 'Authorizing Wallet...' : `Pay ₹${totalAmount}.00 from Wallet`}
                </button>
              </div>
            )}

            {/* 5. CASH TAB VIEW */}
            {activeTab === 'cash' && (
              <div className="flex flex-col items-center text-center gap-4 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-950/60 border border-emerald-500/50 flex items-center justify-center text-emerald-400 text-3xl">
                  💵
                </div>
                <div>
                  <h4 className="text-base font-bold text-white font-header">Handover Direct Cash to Technician</h4>
                  <p className="text-xs text-zinc-400 max-w-sm mt-1">
                    You can pay the exact sum of <strong className="text-emerald-400">₹{totalAmount}.00</strong> directly to the assigned technician at your doorstep.
                  </p>
                </div>

                <div className="p-4 bg-black/40 border border-zinc-800 rounded-2xl text-[11px] text-zinc-400 text-left max-w-sm">
                  <p>✓ Physical & Digital Receipt generated immediately</p>
                  <p>✓ 100% Work Guarantee & 30-Day Service Warranty active</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleFinalizePayment('Cash to Technician')}
                  disabled={isProcessing}
                  className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs transition shadow-lg cursor-pointer"
                >
                  Confirm Cash Handover (₹{totalAmount}.00)
                </button>
              </div>
            )}

          </div>

        </div>

        {/* ------------------------------------------------------------------ */}
        {/* APP REDIRECT / WAITING SCREEN OVERLAY (MATCHING FIG 6.1.1.14) */}
        {/* ------------------------------------------------------------------ */}
        {redirectOverlay && (
          <div className="absolute inset-0 bg-[#070b14]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
            
            <div className="bg-[#0f172a] border border-zinc-750 w-full max-w-md rounded-3xl p-8 flex flex-col items-center gap-5 shadow-2xl relative">
              
              {/* Top Order header */}
              <div className="w-full flex items-center justify-between border-b border-zinc-800 pb-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
                  <span className="font-bold text-white">Rapid Repair Escrow</span>
                </div>
                <span className="font-mono font-black text-emerald-400 text-sm">₹{totalAmount}.00</span>
              </div>

              {/* Central App Brand Logo */}
              <div className="w-20 h-20 rounded-3xl bg-white p-3.5 shadow-2xl flex items-center justify-center border-2 border-zinc-200">
                {currentAppMeta.icon}
              </div>

              {/* Exact text matching reference Fig 6.1.1.14 */}
              <div className="flex flex-col gap-1.5">
                <h3 className="font-header font-black text-lg text-white">
                  Open your {currentAppMeta.name} app and complete the payment
                </h3>
                <p className="text-xs text-zinc-400 max-w-xs">
                  Please accept the payment request from <strong className="text-white">Rapid Repair</strong> on your phone.
                </p>
              </div>

              {/* VPA Badge */}
              <div className="bg-black/60 border border-zinc-800 px-4 py-2 rounded-xl text-xs font-mono text-zinc-300 flex items-center gap-2">
                <span className="text-zinc-500">VPA:</span>
                <span className="text-emerald-400 font-bold">{currentAppMeta.vpa}</span>
              </div>

              {/* Live countdown timer */}
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>Request expires in:</span>
                <span className="font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-md">
                  {formatTime(redirectTimerSeconds)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2.5 w-full mt-2">
                
                {/* Deep Link Launch Button */}
                <a
                  href={`upi://pay?pa=${currentAppMeta.vpa}&pn=RapidRepair&am=${totalAmount}&cu=INR&tn=Order_${orderData.bookingId || '8921'}`}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold text-xs transition shadow-lg flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Launch {currentAppMeta.name} on this device</span>
                </a>

                {/* Instant Verification Simulation */}
                <button
                  type="button"
                  onClick={() => handleFinalizePayment(`UPI - ${currentAppMeta.name}`)}
                  disabled={isProcessing}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Settle via RBI Webhook...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve in {currentAppMeta.name} Simulator (Instant)</span>
                    </>
                  )}
                </button>

                {/* Cancel Payment */}
                <button
                  type="button"
                  onClick={() => setRedirectOverlay(false)}
                  className="text-xs text-zinc-500 hover:text-red-400 transition font-bold mt-1 cursor-pointer"
                >
                  Cancel Payment
                </button>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
