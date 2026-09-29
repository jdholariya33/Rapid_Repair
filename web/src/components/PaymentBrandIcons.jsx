import React, { useState } from 'react';

// =========================================================================
// REALISTIC & OFFICIAL BRAND LOGOS (UPI APPS, CARDS, NETBANKING, WALLETS)
// =========================================================================

// 1. Google Pay (GPay) Official 4-Color G Logo
export const GPayIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg"
        alt="Google Pay"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.2 6.5 29.4 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5c11.6 0 20-8.2 20-20 0-1.7-.2-3.3-.4-5z"/>
      <path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13.5 24 13.5c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.2 6.5 29.4 4.5 24 4.5c-7.9 0-14.7 4.4-17.7 10.2z"/>
      <path fill="#FBBC05" d="M24 45.5c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.1c-2.1 1.4-4.7 2.2-7.3 2.2-5.2 0-9.6-3.3-11.3-8l-6.5 5c3.1 6.3 9.6 11 17.8 11z"/>
      <path fill="#EA4335" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.2 5.1c-1.2 1.1 6.8-4.8 6.8-13.7 0-1.7-.2-3.3-.4-5z"/>
    </svg>
  );
};

// 2. Google Pay Full Pill Badge
export const GPayBadge = ({ className = "h-7" }) => (
  <div className={`inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-zinc-200 rounded-lg shadow-sm ${className}`}>
    <GPayIcon className="w-4 h-4 shrink-0" />
    <span className="text-xs font-bold font-sans text-zinc-900 tracking-tight">Google Pay</span>
  </div>
);

// 3. PhonePe Official Brand Logo (Purple circle with white 'पे')
export const PhonePeIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/7/71/PhonePe_Logo.svg"
        alt="PhonePe"
        className={`${className} object-contain rounded-full`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#5F259F" />
      <path
        d="M68 34H48v-8c0-1.8-1.5-3.3-3.3-3.3h-6.4c-1.8 0-3.3 1.5-3.3 3.3v8H27c-1.8 0-3.3 1.5-3.3 3.3v6.4c0 1.8 1.5 3.3 3.3 3.3h8v9.8c0 11.2 8.2 20.2 19.4 20.2 4.2 0 8-1.2 11.2-3.5v7.9c0 1.8 1.5 3.3 3.3 3.3h6.4c1.8 0 3.3-1.5 3.3-3.3V37.3c0-1.8-1.5-3.3-3.3-3.3zm-13.1 28.2c-4.4 0-8.2-3.8-8.2-8.2V44.2h8.2c4.4 0 8.2 3.8 8.2 8.2s-3.8 9.8-8.2 9.8z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

// 4. Paytm Official Brand Logo (Navy + Cyan)
export const PaytmIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg"
        alt="Paytm"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 100 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="40" rx="6" fill="#002970" />
      <path d="M14 26V13h4.5c3 0 5 1.7 5 4.3 0 2.6-2 4.3-5 4.3h-2v4.4H14zm2.5-6.5h2c1.5 0 2.4-.8 2.4-2.1s-.9-2.1-2.4-2.1h-2v4.2z" fill="#00BAF2"/>
      <path d="M25 26l3.5-10.5h2.5L34.5 26h-2.5l-.6-2h-3.2l-.6 2H25zm3.5-4h2.4l-1.2-4-1.2 4z" fill="#FFFFFF"/>
      <path d="M37 26V15.5h2.4v4l3-4h3l-3.5 4.5 4 6h-3l-2.6-4.2-1 1.2V26H37z" fill="#00BAF2"/>
      <path d="M50 18h-3.5V15.5H57V18h-3.5V26H50V18z" fill="#FFFFFF"/>
      <path d="M59 26V18h3v1.8c.8-1.4 2-2 3.6-2 1.6 0 2.8.7 3.4 1.8.8-1.4 2-2 3.6-2 2.6 0 4.4 1.8 4.4 4.8V26h-3v-5.2c0-1.5-.8-2.3-2-2.3s-2 .8-2 2.3V26h-3v-5.2c0-1.5-.8-2.3-2-2.3s-2 .8-2 2.3V26H59z" fill="#00BAF2"/>
    </svg>
  );
};

// 5. BHIM UPI Official Tricolor Logo
export const BhimIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/e/e1/BHIM_SVG_Logo.svg"
        alt="BHIM UPI"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1"/>
      <path d="M12 10l12 14-12 14h9l12-14-12-14h-9z" fill="#097939"/>
      <path d="M23 10l12 14-12 14h8l12-14-12-14h-8z" fill="#F37021"/>
    </svg>
  );
};

// 6. Unified Payments Interface (UPI) Official Tricolor Logo
export const UpiIcon = ({ className = "w-8 h-5" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg"
        alt="UPI"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="28" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1"/>
      <path d="M14 8l8 6-8 6h5l8-6-8-6h-5z" fill="#097939"/>
      <path d="M22 8l8 6-8 6h4l8-6-8-6h-4z" fill="#F37021"/>
      <text x="36" y="18" fill="#0B3C5D" fontSize="9" fontWeight="bold" fontFamily="sans-serif">UPI</text>
    </svg>
  );
};

// 7. Amazon Pay Official Logo
export const AmazonPayIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/2/29/Amazon_Pay_logo.svg"
        alt="Amazon Pay"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 60 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="36" rx="6" fill="#232F3E" />
      <path d="M14 18c3-.8 7-1.2 10-1.2 4.5 0 7 1.2 7 4.5v7h-3v-2.2c-1.5 1.6-3.8 2.5-6.2 2.5-4 0-6.8-2.4-6.8-5.8 0-4 3.4-5.5 8.8-5.5 1 0 2.2.1 3.2.3v-.8c0-1.8-1.2-2.7-3.8-2.7-2.4 0-5.2.6-7.2 1.6L14 18zm10.5 4.3c-3 0-5 1-5 3.1 0 1.5 1.2 2.5 3 2.5 2.2 0 4.5-1.4 4.5-3.8v-2.1c-.8-.2-1.7-.2-2.5-.2z" fill="#FFFFFF"/>
      <text x="34" y="25" fill="#FF9900" fontSize="12" fontWeight="bold" fontFamily="sans-serif">pay</text>
      <path d="M12 30c9 4 24 3.5 32-1.5-.6-.6-1.8-1.5-2.6-2-6.5 4-18 4-26.5.5l-2.9 3z" fill="#FF9900"/>
    </svg>
  );
};

// 8. CRED Pay Official Logo
export const CredIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/en/7/7c/Cred_club_logo.svg"
        alt="CRED"
        className={`${className} object-contain rounded-md`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#121212" stroke="#333" strokeWidth="1" />
      <path d="M14 14h20v20H14z" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M19 19h10v10H19z" fill="#FFFFFF" />
      <circle cx="24" cy="24" r="2" fill="#121212" />
    </svg>
  );
};

// 9. WhatsApp Pay Official Logo
export const WhatsAppPayIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp Pay"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="23" fill="#25D366" />
      <path d="M35 13A15.5 15.5 0 0 0 13 35l-2.5 9 9.3-2.4A15.5 15.5 0 0 0 35 13zm-11 24.3c-2.3 0-4.6-.6-6.5-1.8l-.5-.3-4.8 1.3 1.3-4.7-.3-.5c-1.3-2-2-4.4-2-6.8 0-7.2 5.8-13 13-13s13 5.8 13 13-5.8 13-13 13z" fill="#FFFFFF"/>
    </svg>
  );
};

// 10. PayPal Official Double P
export const PayPalIcon = ({ className = "w-6 h-6" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
        alt="PayPal"
        className={`${className} object-contain`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#F4F7FC" />
      <path d="M18.5 13h9c3.2 0 5.8 2 5.2 5.4-.6 3.6-3.2 5.6-6.4 5.6h-3.4l-1.6 10h-4.4L21.3 13z" fill="#003087"/>
      <path d="M22 19h7.5c2.7 0 4.8 1.7 4.3 4.5-.5 3-2.7 4.7-5.3 4.7h-2.8l-1.3 8.3h-3.7l1.3-17.5z" fill="#0079C1"/>
    </svg>
  );
};

// 11. Visa Official Card Logo
export const VisaIcon = ({ className = "w-8 h-5" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg"
        alt="Visa"
        className={`${className} object-contain bg-white px-1 py-0.5 rounded`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="30" rx="4" fill="#1A1F71" />
      <path d="M18.2 20.8l2.6-12.4h3.3l-2.6 12.4h-3.3zm13.7-12.1c-.7-.3-1.8-.5-3.1-.5-3.4 0-5.8 1.8-5.8 4.4 0 1.9 1.7 3 3 3.6 1.4.7 1.8 1.1 1.8 1.7 0 .9-1.1 1.4-2.2 1.4-1.5 0-2.3-.2-3.5-.7l-.5-.2-.5 2.5c.8.4 2.2.7 3.7.7 3.6 0 6-1.8 6-4.5 0-1.5-.9-2.7-3-3.7-1.3-.6-2-1.1-2-1.7 0-.6.7-1.2 2.1-1.2 1.2 0 2.1.3 2.8.6l.3.2.9-2.3zm8.1 0h-2.5c-.8 0-1.4.2-1.7 1l-5 11.4h3.5l.7-1.9h4.3l.4 1.9h3.1l-2.8-12.4zm-4.3 8.3c.3-.8 1.4-3.7 1.4-3.7l.8 3.7h-2.2zM14.7 8.4l-3.2 8.5-.3-1.7c-.6-2-2.3-4.2-4.3-5.3l2.8 10.9h3.5l5.2-12.4h-3.7z" fill="#FFFFFF"/>
    </svg>
  );
};

// 12. Mastercard Official Overlapping Circles
export const MastercardIcon = ({ className = "w-8 h-5" }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
        alt="Mastercard"
        className={`${className} object-contain bg-zinc-900 px-1 py-0.5 rounded`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 48 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="30" rx="4" fill="#222222" />
      <circle cx="19" cy="15" r="9" fill="#EB001B" />
      <circle cx="29" cy="15" r="9" fill="#F79E1B" fillOpacity="0.85" />
    </svg>
  );
};

// 13. RuPay Official Card Logo
export const RupayIcon = ({ className = "w-8 h-5" }) => (
  <svg className={className} viewBox="0 0 54 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="54" height="30" rx="4" fill="#0D2E5C" />
    <path d="M12 21V9h5.5c3.2 0 5 1.7 5 4.3 0 2.6-1.8 4.3-5 4.3h-2.7V21H12zm2.8-6h2.5c1.4 0 2.2-.8 2.2-2s-.8-2-2.2-2h-2.5v4z" fill="#FFFFFF"/>
    <path d="M28 21l-3-12h2.8l2.1 8.8L32 9h2.8l-3 12H28z" fill="#F37021"/>
    <path d="M38 9l-4 12h2.8l4-12H38z" fill="#097939"/>
  </svg>
);

// 14. State Bank of India (SBI)
export const SbiIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="23" fill="#00A5E3" />
    <circle cx="24" cy="24" r="14" fill="#FFFFFF" />
    <circle cx="24" cy="24" r="7" fill="#00A5E3" />
    <rect x="22" y="24" width="4" height="14" fill="#00A5E3" />
  </svg>
);

// 15. HDFC Bank
export const HdfcIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#004C8F" />
    <rect x="8" y="8" width="32" height="32" fill="#ED232A" />
    <rect x="14" y="14" width="20" height="20" fill="#FFFFFF" />
    <rect x="18" y="18" width="12" height="12" fill="#004C8F" />
    <rect x="22" y="8" width="4" height="32" fill="#004C8F" />
    <rect x="8" y="22" width="32" height="4" fill="#004C8F" />
  </svg>
);

// 16. ICICI Bank
export const IciciIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#8B191B" />
    <circle cx="24" cy="24" r="15" stroke="#F37021" strokeWidth="4" fill="none" />
    <path d="M21 16h6v16h-6z" fill="#FFFFFF" />
  </svg>
);

// 17. Axis Bank
export const AxisIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#97144D" />
    <path d="M12 34l12-20 12 20h-7l-5-8.5-5 8.5H12z" fill="#FFFFFF"/>
  </svg>
);

// 18. Kotak Mahindra Bank
export const KotakIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#ED1C24" />
    <path d="M24 12c-6.6 0-12 5.4-12 12s5.4 12 12 12c4.4 0 8.3-2.4 10.4-6h-4.8c-1.5 1.8-3.9 3-6.6 3-4.4 0-8-3.6-8-8s3.6-8 8-8c2.7 0 5.1 1.2 6.6 3h4.8c-2.1-3.6-6-6-10.4-6z" fill="#FFFFFF"/>
  </svg>
);

// 19. Razorpay Verified Badge
export const RazorpayBadge = ({ className = "h-5" }) => (
  <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-950/60 border border-blue-500/40 rounded-md text-[10px] font-bold text-blue-300 ${className}`}>
    <svg className="w-3.5 h-3.5 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
    <span>Secured by <strong className="text-white font-mono">Razorpay</strong></span>
  </div>
);
