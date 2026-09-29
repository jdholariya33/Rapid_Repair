import React, { useState } from 'react';
import { 
  X, CheckCircle2, ShieldCheck, ArrowRight, RefreshCw, 
  Smartphone, Landmark, CreditCard, AlertCircle, Check, Sparkles, Building2
} from 'lucide-react';
import { 
  GPayIcon, PhonePeIcon, PaytmIcon, BhimIcon, UpiIcon,
  AmazonPayIcon, CredIcon, WhatsAppPayIcon, PayPalIcon,
  SbiIcon, HdfcIcon, IciciIcon, AxisIcon, KotakIcon, 
  VisaIcon, MastercardIcon, RupayIcon, RazorpayBadge 
} from './PaymentBrandIcons';
import { recordWorkerWithdrawal } from '../utils/syncHub';

export const WorkerWithdrawalModal = ({
  isOpen,
  onClose,
  availableBalance = 0,
  workerProfile = {},
  onWithdrawalSuccess
}) => {
  if (!isOpen) return null;

  const [withdrawAmount, setWithdrawAmount] = useState(
    availableBalance > 0 ? Math.min(1000, availableBalance).toString() : '500'
  );
  const [selectedMethod, setSelectedMethod] = useState('upi'); // 'upi' | 'bank' | 'card'
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay'); // 'gpay' | 'phonepe' | 'paytm' | 'bhim'
  
  // UPI Form
  const defaultVpa = workerProfile.email?.split('@')[0] ? `${workerProfile.email.split('@')[0]}@okaxis` : 'kirtan@okaxis';
  const [upiVpa, setUpiVpa] = useState(defaultVpa);

  // Bank Form
  const [selectedBank, setSelectedBank] = useState('sbi');
  const [accountHolder, setAccountHolder] = useState(workerProfile.fullName || 'Kirtan Mehta');
  const [accountNumber, setAccountNumber] = useState('987654321098');
  const [ifscCode, setIfscCode] = useState('SBIN0001234');
  const [accountType, setAccountType] = useState('savings');

  // Card Form
  const [cardNumber, setCardNumber] = useState('4532 9821 7734 9012');
  const [cardExpiry, setCardExpiry] = useState('11/28');

  // State
  const [isProcessing, setIsProcessing] = useState(false);
  const [successDetails, setSuccessDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const numAmount = parseFloat(withdrawAmount) || 0;

  const handlePresetClick = (amt) => {
    setWithdrawAmount(amt.toString());
    setErrorMessage('');
  };

  const handleMaxClick = () => {
    setWithdrawAmount(availableBalance.toFixed(2));
    setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (numAmount <= 0) {
      setErrorMessage('Please enter a valid withdrawal amount.');
      return;
    }
    if (numAmount > availableBalance) {
      setErrorMessage(`Withdrawal amount (₹${numAmount}) exceeds available balance (₹${availableBalance.toFixed(2)}).`);
      return;
    }
    if (numAmount < 100) {
      setErrorMessage('Minimum instant withdrawal amount is ₹100.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    let appName = 'Google Pay';
    let destination = upiVpa;

    if (selectedMethod === 'upi') {
      const appNames = {
        gpay: 'Google Pay',
        phonepe: 'PhonePe',
        paytm: 'Paytm UPI',
        amazonpay: 'Amazon Pay',
        bhim: 'BHIM UPI',
        whatsapp: 'WhatsApp Pay',
        cred: 'CRED Pay',
        paypal: 'PayPal'
      };
      appName = appNames[selectedUpiApp] || 'UPI Transfer';
      destination = upiVpa;
    } else if (selectedMethod === 'bank') {
      appName = `${selectedBank.toUpperCase()} Bank`;
      destination = `A/C •••• ${accountNumber.slice(-4)} (${ifscCode})`;
    } else if (selectedMethod === 'card') {
      appName = 'Debit Card Instant Push';
      destination = `Card •••• ${cardNumber.slice(-4)}`;
    }

    setTimeout(() => {
      const emailToUse = workerProfile.email || 'kirtanmehta33@gmail.com';
      const withdrawalRecord = recordWorkerWithdrawal(emailToUse, {
        amount: numAmount,
        method: selectedMethod.toUpperCase(),
        app: appName,
        destination,
        referenceId: `IMPS-${Math.floor(100000000000 + Math.random() * 900000000000)}`
      });

      setIsProcessing(false);
      setSuccessDetails(withdrawalRecord);

      if (onWithdrawalSuccess) {
        onWithdrawalSuccess(withdrawalRecord);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      
      <div className="bg-[#0b101b] border border-zinc-700/60 rounded-3xl w-full max-w-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col text-zinc-100 max-h-[92vh]">
        
        {/* MODAL HEADER */}
        <div className="bg-[#0f172a] border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black text-lg">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider">Instant Specialist Payout</h3>
                <span className="text-[10px] bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono px-2 py-0.5 rounded-full font-bold">
                  24x7 IMPS / UPI
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Withdraw your earned service income directly to your preferred app or bank</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          
          {/* SUCCESS STATE SCREEN */}
          {successDetails ? (
            <div className="flex flex-col items-center text-center gap-4 py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-950 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 text-3xl shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-bounce">
                ✓
              </div>

              <div>
                <h3 className="text-xl font-black text-white font-header">Instant Transfer Successful!</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  ₹{successDetails.amount.toFixed(2)} has been transferred directly to your account.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="w-full bg-black/60 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2 text-xs text-left">
                <div className="flex justify-between text-zinc-400">
                  <span>Transfer UTR Ref:</span>
                  <span className="text-white font-mono font-bold">{successDetails.referenceId}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Destination:</span>
                  <span className="text-emerald-400 font-bold">{successDetails.app} ({successDetails.destination})</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Settlement Mode:</span>
                  <span className="text-white">IMPS / UPI 2.0 Instant Credit</span>
                </div>
                <div className="flex justify-between text-zinc-400 border-t border-zinc-800/80 pt-2 font-black text-sm text-white">
                  <span>Amount Disbursed:</span>
                  <span className="text-emerald-400 font-mono">₹{successDetails.amount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 rounded-xl font-bold text-xs transition shadow-lg cursor-pointer mt-2"
              >
                Done & Return to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              
              {/* AVAILABLE BALANCE HERO */}
              <div className="bg-gradient-to-r from-emerald-950/40 via-charcoal to-slate-900 border border-emerald-500/40 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                <div>
                  <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">Available Wallet Balance</span>
                  <h2 className="text-2xl font-black font-mono text-emerald-400">₹{availableBalance.toFixed(2)}</h2>
                </div>
                <span className="text-[10px] text-emerald-300 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-1 rounded-full font-bold">
                  ✓ Instant Payout Ready
                </span>
              </div>

              {/* AMOUNT TO WITHDRAW INPUT & PRESETS */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-zinc-300">Enter Amount to Withdraw (₹)</label>
                  <button 
                    type="button" 
                    onClick={handleMaxClick}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold cursor-pointer underline"
                  >
                    Withdraw All
                  </button>
                </div>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-mono font-bold text-lg">₹</span>
                  <input
                    type="number"
                    required
                    min="100"
                    max={availableBalance}
                    value={withdrawAmount}
                    onChange={(e) => {
                      setWithdrawAmount(e.target.value);
                      setErrorMessage('');
                    }}
                    className="w-full bg-black/50 border border-zinc-700 rounded-xl pl-8 pr-4 py-3 text-white font-mono text-lg font-bold focus:outline-none focus:border-emerald-500"
                    placeholder="500"
                  />
                </div>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {[500, 1000, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handlePresetClick(amt)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                        withdrawAmount === amt.toString()
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                      }`}
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* WITHDRAWAL METHOD SELECTOR TABS */}
              <div className="flex flex-col gap-2.5">
                <label className="text-xs font-bold text-zinc-300">Select Payout Destination:</label>
                
                <div className="grid grid-cols-3 gap-2">
                  
                  {/* UPI Apps Tab */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('upi')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                      selectedMethod === 'upi'
                        ? 'bg-emerald-950/50 border-emerald-500 text-white shadow-lg'
                        : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-bold">UPI Apps</span>
                    <span className="text-[9px] text-zinc-500">GPay, PhonePe</span>
                  </button>

                  {/* Direct Bank Account Tab */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('bank')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                      selectedMethod === 'bank'
                        ? 'bg-emerald-950/50 border-emerald-500 text-white shadow-lg'
                        : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Landmark className="w-5 h-5 text-blue-400" />
                    <span className="text-xs font-bold">Bank Transfer</span>
                    <span className="text-[9px] text-zinc-500">IMPS 24x7</span>
                  </button>

                  {/* Debit Card Tab */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('card')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                      selectedMethod === 'card'
                        ? 'bg-emerald-950/50 border-emerald-500 text-white shadow-lg'
                        : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-purple-400" />
                    <span className="text-xs font-bold">Debit Card</span>
                    <span className="text-[9px] text-zinc-500">Instant Push</span>
                  </button>

                </div>
              </div>

              {/* -------------------------------------------------- */}
              {/* TAB 1: UPI APPS CONFIGURATION */}
              {/* -------------------------------------------------- */}
              {selectedMethod === 'upi' && (
                <div className="bg-black/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-3">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                    Select Your Preferred UPI App:
                  </span>

                  {/* Realistic App Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    
                    {/* Google Pay */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('gpay');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@okaxis` : `${prev}@okaxis`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'gpay'
                          ? 'bg-blue-950/60 border-blue-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm">
                        <GPayIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">Google Pay</span>
                    </button>

                    {/* PhonePe */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('phonepe');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@ybl` : `${prev}@ybl`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'phonepe'
                          ? 'bg-purple-950/60 border-purple-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-purple-900 flex items-center justify-center p-1 shadow-sm">
                        <PhonePeIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">PhonePe</span>
                    </button>

                    {/* Paytm */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('paytm');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@paytm` : `${prev}@paytm`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'paytm'
                          ? 'bg-sky-950/60 border-sky-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#002970] flex items-center justify-center p-1 shadow-sm">
                        <PaytmIcon className="w-7 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">Paytm UPI</span>
                    </button>

                    {/* Amazon Pay */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('amazonpay');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@apl` : `${prev}@apl`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'amazonpay'
                          ? 'bg-amber-950/60 border-amber-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#232f3e] flex items-center justify-center p-1 shadow-sm">
                        <AmazonPayIcon className="w-7 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">Amazon Pay</span>
                    </button>

                    {/* BHIM UPI */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('bhim');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@upi` : `${prev}@upi`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'bhim'
                          ? 'bg-emerald-950/60 border-emerald-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 flex items-center justify-center p-1 shadow-sm">
                        <BhimIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">BHIM UPI</span>
                    </button>

                    {/* WhatsApp Pay */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('whatsapp');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@waaxis` : `${prev}@waaxis`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'whatsapp'
                          ? 'bg-green-950/60 border-green-500 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#25D366] flex items-center justify-center p-1 shadow-sm">
                        <WhatsAppPayIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">WhatsApp Pay</span>
                    </button>

                    {/* CRED Pay */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('cred');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@cred` : `${prev}@cred`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'cred'
                          ? 'bg-zinc-800 border-zinc-400 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-black border border-zinc-700 flex items-center justify-center p-1 shadow-sm">
                        <CredIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">CRED Pay</span>
                    </button>

                    {/* PayPal */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp('paypal');
                        setUpiVpa(prev => prev.includes('@') ? `${prev.split('@')[0]}@paypal` : `${prev}@paypal`);
                      }}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        selectedUpiApp === 'paypal'
                          ? 'bg-blue-950/60 border-blue-400 text-white shadow-md'
                          : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#003087] flex items-center justify-center p-1 shadow-sm">
                        <PayPalIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold">PayPal</span>
                    </button>

                  </div>

                  {/* UPI VPA Input */}
                  <div className="flex flex-col gap-1 mt-1">
                    <label className="text-[11px] font-bold text-zinc-400">Your UPI ID (VPA)</label>
                    <input
                      type="text"
                      required
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="e.g. kirtan@okaxis"
                      className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex gap-1.5 mt-1 text-[10px] text-zinc-400">
                      <span>Quick handle:</span>
                      {['@okaxis', '@okhdfcbank', '@ybl', '@paytm'].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => {
                            const name = upiVpa.includes('@') ? upiVpa.split('@')[0] : upiVpa;
                            setUpiVpa(`${name}${h}`);
                          }}
                          className="text-emerald-400 hover:text-emerald-300 font-mono font-bold cursor-pointer"
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* -------------------------------------------------- */}
              {/* TAB 2: DIRECT BANK ACCOUNT CONFIGURATION */}
              {/* -------------------------------------------------- */}
              {selectedMethod === 'bank' && (
                <div className="bg-black/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-3 text-xs">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                    Select Your Bank:
                  </span>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      { id: 'sbi', name: 'SBI', icon: <SbiIcon className="w-5 h-5" /> },
                      { id: 'hdfc', name: 'HDFC', icon: <HdfcIcon className="w-5 h-5" /> },
                      { id: 'icici', name: 'ICICI', icon: <IciciIcon className="w-5 h-5" /> },
                      { id: 'axis', name: 'Axis', icon: <AxisIcon className="w-5 h-5" /> },
                      { id: 'kotak', name: 'Kotak', icon: <KotakIcon className="w-5 h-5" /> },
                      { id: 'pnb', name: 'PNB', icon: <Landmark className="w-5 h-5 text-blue-400" /> },
                    ].map(b => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBank(b.id)}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition cursor-pointer ${
                          selectedBank === b.id
                            ? 'bg-blue-950/60 border-blue-500 text-white'
                            : 'bg-black/50 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {b.icon}
                        <span className="text-[10px] font-bold">{b.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 mt-1">
                    <div className="flex flex-col gap-1">
                      <label className="text-zinc-400 font-bold">Account Holder Name</label>
                      <input
                        type="text"
                        required
                        value={accountHolder}
                        onChange={(e) => setAccountHolder(e.target.value)}
                        className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-zinc-400 font-bold">Account Number</label>
                        <input
                          type="text"
                          required
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-zinc-400 font-bold">IFSC Code</label>
                        <input
                          type="text"
                          required
                          value={ifscCode}
                          onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                          className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-blue-500 uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* -------------------------------------------------- */}
              {/* TAB 3: DEBIT CARD CONFIGURATION */}
              {/* -------------------------------------------------- */}
              {selectedMethod === 'card' && (
                <div className="bg-black/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Debit Card Direct Push</span>
                    <div className="flex items-center gap-1">
                      <VisaIcon className="w-5 h-3" />
                      <MastercardIcon className="w-5 h-3" />
                      <RupayIcon className="w-5 h-3" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-zinc-400 font-bold">Card Number</label>
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-zinc-400 font-bold">Card Expiry (MM/YY)</label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ERROR ALERT */}
              {errorMessage && (
                <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* SETTLEMENT GUARANTEE STRIP */}
              <div className="p-3 bg-black/30 border border-zinc-800/60 rounded-xl flex items-center justify-between text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Settlement Fee: <strong className="text-emerald-400">₹0.00 (0% Partner Free)</strong></span>
                </div>
                <span className="text-[10px] text-zinc-500">Speed: Instant (&lt; 60s)</span>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={isProcessing || numAmount <= 0 || numAmount > availableBalance}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl font-header font-black text-sm uppercase tracking-wider transition shadow-lg hover:scale-[1.01] active:scale-98 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-1"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Instant Payout...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    <span>Confirm & Withdraw ₹{numAmount > 0 ? numAmount.toFixed(2) : '0.00'}</span>
                  </>
                )}
              </button>

            </form>
          )}

        </div>

      </div>

    </div>
  );
};
