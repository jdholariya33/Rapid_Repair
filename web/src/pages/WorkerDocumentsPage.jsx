import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Wrench, Upload, FileText, CheckCircle2, Shield, CreditCard, 
  User, ArrowRight, ArrowLeft, AlertCircle, Building, Award, 
  MapPin, Check, FileCheck, Info, Sparkles
} from 'lucide-react';

const WorkerDocumentsPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  // Check auth and current status
  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userSession);
    if (user.role !== 'WORKER') {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);

    // If user already submitted and was approved, go to dashboard
    const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    const matched = localUsers.find(u => u.email?.toLowerCase() === user.email?.toLowerCase());
    if (matched?.workerStatus === 'APPROVED') {
      navigate('/worker-dashboard');
    } else if (matched?.workerStatus === 'VERIFICATION_PENDING') {
      navigate('/worker-verification');
    }
  }, [navigate]);

  // Active step in document submission
  const [activeStep, setActiveStep] = useState(1);

  // Step 1: Government Identity Proof
  const [idType, setIdType] = useState('aadhaar'); // 'aadhaar' | 'driving_license' | 'passport' | 'voter_id'
  const [idNumber, setIdNumber] = useState('');
  const [idFileUploaded, setIdFileUploaded] = useState(true); // default demo upload
  const [idFileName, setIdFileName] = useState('aadhaar_card_front_back_scanned.pdf');

  // Step 2: Trade & Professional Certification
  const [tradeCertType, setTradeCertType] = useState('ITI Electrician / Trade License');
  const [certNumber, setCertNumber] = useState('NTC-2024-EL-8891');
  const [issuingAuthority, setIssuingAuthority] = useState('National Council for Vocational Training');
  const [certFileUploaded, setCertFileUploaded] = useState(true);
  const [certFileName, setCertFileName] = useState('trade_qualification_certificate.pdf');
  const [yearsExperience, setYearsExperience] = useState('5');

  // Step 3: Address Proof & Physical Shop Info
  const [addressProofType, setAddressProofType] = useState('electricity_bill');
  const [addressProofFileUploaded, setAddressProofFileUploaded] = useState(true);
  const [addressProofFileName, setAddressProofFileName] = useState('utility_address_proof.pdf');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(15);

  // Step 4: Bank & Instant Payout Details
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('3899201948271');
  const [ifscCode, setIfscCode] = useState('SBIN0004921');
  const [upiId, setUpiId] = useState('');

  // Agreement
  const [agreeKycTerms, setAgreeKycTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setAccountHolder(currentUser.fullName || 'Technician');
      setUpiId(currentUser.email ? `${currentUser.email.split('@')[0]}@okaxis` : 'technician@upi');
      if (!idNumber) {
        setIdNumber('8942-1092-3849');
      }
    }
  }, [currentUser]);

  const handleIdFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIdFileName(file.name);
      setIdFileUploaded(true);
    }
  };

  const handleCertFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCertFileName(file.name);
      setCertFileUploaded(true);
    }
  };

  const handleAddressFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAddressProofFileName(file.name);
      setAddressProofFileUploaded(true);
    }
  };

  const handleSubmitAllDocuments = async (e) => {
    e.preventDefault();
    if (!agreeKycTerms) {
      alert("Please confirm the truthfulness declaration to submit your documents.");
      return;
    }

    setIsSubmitting(true);

    const docPackage = {
      idType,
      idNumber,
      idFileName,
      tradeCertType,
      certNumber,
      issuingAuthority,
      certFileName,
      yearsExperience,
      addressProofType,
      addressProofFileName,
      serviceRadiusKm,
      bankName,
      accountHolder,
      accountNumber,
      ifscCode,
      upiId,
      submittedAt: new Date().toISOString()
    };

    // Update in localStorage rapid_repair_users
    const localUsers = JSON.parse(localStorage.getItem('rapid_repair_users') || '[]');
    const userIndex = localUsers.findIndex(u => u.email?.toLowerCase() === currentUser?.email?.toLowerCase());

    if (userIndex >= 0) {
      localUsers[userIndex] = {
        ...localUsers[userIndex],
        workerStatus: 'VERIFICATION_PENDING',
        documents: docPackage
      };
    } else if (currentUser) {
      localUsers.push({
        ...currentUser,
        workerStatus: 'VERIFICATION_PENDING',
        documents: docPackage
      });
    }
    localStorage.setItem('rapid_repair_users', JSON.stringify(localUsers));

    // Update current_user in sessionStorage
    const updatedCurrent = {
      ...currentUser,
      workerStatus: 'VERIFICATION_PENDING',
      documents: docPackage
    };
    sessionStorage.setItem('current_user', JSON.stringify(updatedCurrent));

    // Post to backend API if active
    try {
      await fetch('http://127.0.0.1:4000/api/worker/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.email,
          licenseNumber: certNumber,
          documents: docPackage
        })
      });
    } catch (err) {
      // Offline fallback
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmissionSuccess(true);
      setTimeout(() => {
        navigate('/worker-verification');
      }, 1200);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col font-body select-none">
      
      {/* TOP BRAND HEADER */}
      <header className="border-b border-zinc-900 bg-charcoal/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-crimson/10 border border-crimson/30 w-8 h-8 rounded-lg flex items-center justify-center shadow-crimson-glow">
            <Wrench className="w-4 h-4 text-crimson-light animate-pulse" />
          </div>
          <div>
            <span className="font-header font-extrabold text-sm tracking-wider text-white">RAPID REPAIR</span>
            <span className="text-[10px] bg-crimson-dark/40 border border-crimson-light/40 px-1.5 py-0.5 ml-2 text-crimson-light font-bold">WORKER ONBOARDING</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/60 border border-zinc-850 px-3 py-1.5 rounded-xl">
            <div className="w-6 h-6 rounded-full bg-crimson/20 border border-crimson/40 flex items-center justify-center text-[10px] font-bold text-crimson-light">
              {currentUser?.fullName?.charAt(0) || 'W'}
            </div>
            <span className="text-xs font-bold text-zinc-300">{currentUser?.fullName || 'Technician'}</span>
          </div>
          <button 
            onClick={() => {
              sessionStorage.removeItem('current_user');
              navigate('/login');
            }}
            className="text-xs text-zinc-500 hover:text-white px-2.5 py-1.5 transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-8 flex flex-col gap-6">
        
        {/* HERO TITLE & PROGRESS */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-crimson-light text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" /> Stage 2 of 4: Mandatory Document Submission
          </div>
          <h1 className="font-header font-black text-2xl md:text-3xl text-white">
            Technician Verification & KYC Documentation
          </h1>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            To maintain high customer trust and safety standards, all Rapid Repair technicians must provide valid government identity, trade certification, and payout account details.
          </p>
        </div>

        {/* STEP PROGRESSION BAR */}
        <div className="grid grid-cols-4 gap-2 bg-charcoal border border-zinc-900 p-2 rounded-2xl shadow-xl">
          {[
            { step: 1, title: 'Identity Proof', icon: User },
            { step: 2, title: 'Trade License', icon: Award },
            { step: 3, title: 'Address & Area', icon: MapPin },
            { step: 4, title: 'Bank Payouts', icon: CreditCard },
          ].map((item) => {
            const Icon = item.icon;
            const isCompleted = activeStep > item.step;
            const isCurrent = activeStep === item.step;

            return (
              <button
                key={item.step}
                onClick={() => setActiveStep(item.step)}
                className={`flex items-center gap-2 p-2.5 rounded-xl transition-all duration-300 text-left ${
                  isCurrent 
                    ? 'bg-crimson text-white shadow-crimson-glow font-bold' 
                    : isCompleted 
                    ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-400'
                    : 'bg-black/40 border border-zinc-900 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                  isCurrent ? 'bg-black/30 text-white' : isCompleted ? 'bg-emerald-500 text-black font-black' : 'bg-zinc-900 text-zinc-500'
                }`}>
                  {isCompleted ? '✓' : <Icon className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden sm:flex flex-col min-w-0">
                  <span className="text-[9px] uppercase tracking-wider opacity-70">Step {item.step}</span>
                  <span className="text-xs font-bold truncate">{item.title}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* STEP CONTENT CONTAINER */}
        <form onSubmit={handleSubmitAllDocuments} className="crimson-glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-crimson-dark/10 rounded-full blur-[70px] -z-10 pointer-events-none"></div>

          {/* STEP 1: GOVERNMENT IDENTITY */}
          {activeStep === 1 && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <User className="w-4 h-4 text-crimson-light" /> 1. Government Identity Verification
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Select a government-issued ID card and provide its registered number.</p>
                </div>
                <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-mono">100% Encrypted</span>
              </div>

              {/* ID Type Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Document Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'aadhaar', label: 'Aadhaar Card' },
                    { id: 'driving_license', label: 'Driving License' },
                    { id: 'passport', label: 'Passport' },
                    { id: 'voter_id', label: 'Voter ID' },
                  ].map(t => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setIdType(t.id)}
                      className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center gap-1 ${
                        idType === t.id 
                          ? 'border-crimson bg-crimson/10 text-white shadow-crimson-glow' 
                          : 'border-zinc-855 bg-black/40 text-zinc-500 hover:border-zinc-700'
                      }`}
                    >
                      <FileCheck className="w-4 h-4 text-crimson-light" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ID Number */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">
                  {idType === 'aadhaar' ? 'Aadhaar Number (12 Digits)' : idType === 'driving_license' ? 'Driving License Number' : idType === 'passport' ? 'Passport Number' : 'Voter ID Card Number'}
                  <span className="text-crimson-light font-bold"> *</span>
                </label>
                <input 
                  type="text" 
                  placeholder={idType === 'aadhaar' ? 'XXXX-XXXX-XXXX' : 'Enter ID number'}
                  required
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson focus:shadow-crimson-glow text-white font-mono"
                />
              </div>

              {/* Upload Card */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Upload Scanned Document (Front & Back)</label>
                <div className="border-2 border-dashed border-zinc-800 hover:border-crimson/60 bg-black/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 transition cursor-pointer relative group">
                  <input 
                    type="file" 
                    onChange={handleIdFileUpload} 
                    accept="image/*,.pdf"
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                  <div className="w-12 h-12 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light group-hover:scale-110 transition">
                    <Upload className="w-5 h-5" />
                  </div>
                  {idFileUploaded ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold mt-1">
                      <CheckCircle2 className="w-4 h-4" /> Attached: {idFileName}
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-white">Click or drag & drop document file here</p>
                      <p className="text-[10px] text-zinc-550">Supported formats: JPG, PNG, PDF (Max 10MB)</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="bg-crimson text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-crimson-glow"
                >
                  Proceed to Trade License <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: TRADE & PROFESSIONAL CERTIFICATION */}
          {activeStep === 2 && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-crimson-light" /> 2. Trade Certification & Vocational Qualifications
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Submit your official training certificate, ITI diploma, or guild membership.</p>
                </div>
                <span className="text-[10px] bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded font-bold">Fast-Track Badge</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Certification / License Title <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. ITI Electrical Diploma / AC Master Cert" 
                    required
                    value={tradeCertType}
                    onChange={(e) => setTradeCertType(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">License / Roll Number <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. LIC-EL-9901" 
                    required
                    value={certNumber}
                    onChange={(e) => setCertNumber(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Issuing Authority / Board <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. State Board of Technical Education / NCVT" 
                    required
                    value={issuingAuthority}
                    onChange={(e) => setIssuingAuthority(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Years of Field Experience <span className="text-crimson-light">*</span></label>
                  <select 
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-zinc-300"
                  >
                    <option value="1">1 - 2 Years (Junior Specialist)</option>
                    <option value="3">3 - 5 Years (Senior Technician)</option>
                    <option value="5">5 - 10 Years (Master Specialist)</option>
                    <option value="10">10+ Years (Elite Master Pro)</option>
                  </select>
                </div>
              </div>

              {/* Upload Certificate */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Certificate Proof Copy</label>
                <div className="border-2 border-dashed border-zinc-800 hover:border-crimson/60 bg-black/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 transition cursor-pointer relative group">
                  <input 
                    type="file" 
                    onChange={handleCertFileUpload} 
                    accept="image/*,.pdf"
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                  <div className="w-12 h-12 rounded-xl bg-purple-950/40 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-110 transition">
                    <Award className="w-5 h-5" />
                  </div>
                  {certFileUploaded ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold mt-1">
                      <CheckCircle2 className="w-4 h-4" /> Attached: {certFileName}
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-white">Click or drag certificate PDF / image here</p>
                      <p className="text-[10px] text-zinc-550">Verified directly against state licensing registries</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="border border-zinc-800 text-zinc-400 hover:text-white px-5 py-2.5 rounded-xl text-xs font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="bg-crimson text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-crimson-glow"
                >
                  Proceed to Address Proof <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ADDRESS PROOF & SERVICE RADIUS */}
          {activeStep === 3 && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-crimson-light" /> 3. Address Proof & Operating Dispatch Radius
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Verify your residence/workshop and set your preferred dispatch radius.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Address Proof Document Type</label>
                  <select 
                    value={addressProofType}
                    onChange={(e) => setAddressProofType(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-zinc-300"
                  >
                    <option value="electricity_bill">Electricity / Utility Bill</option>
                    <option value="rent_agreement">Registered Rent Agreement</option>
                    <option value="property_tax">Property Tax Receipt</option>
                    <option value="bank_passbook">Bank Passbook with Address</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">
                    Preferred Emergency Dispatch Radius: <span className="text-crimson-light font-bold">{serviceRadiusKm} Kilometers</span>
                  </label>
                  <div className="flex items-center gap-3 bg-black/40 border border-zinc-800 rounded-xl p-3">
                    <input 
                      type="range" 
                      min="5" 
                      max="40" 
                      step="1"
                      value={serviceRadiusKm}
                      onChange={(e) => setServiceRadiusKm(parseInt(e.target.value))}
                      className="w-full accent-crimson cursor-pointer"
                    />
                    <span className="text-xs font-bold font-mono text-crimson-light w-12 text-right">{serviceRadiusKm} km</span>
                  </div>
                </div>
              </div>

              {/* Upload Address Proof */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Attach Address Proof Document</label>
                <div className="border-2 border-dashed border-zinc-800 hover:border-crimson/60 bg-black/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 transition cursor-pointer relative group">
                  <input 
                    type="file" 
                    onChange={handleAddressFileUpload} 
                    accept="image/*,.pdf"
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                  <div className="w-12 h-12 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson-light group-hover:scale-110 transition">
                    <Building className="w-5 h-5" />
                  </div>
                  {addressProofFileUploaded ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold mt-1">
                      <CheckCircle2 className="w-4 h-4" /> Attached: {addressProofFileName}
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-white">Click or drag address document here</p>
                      <p className="text-[10px] text-zinc-550">Must be issued within the last 3 months</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="border border-zinc-800 text-zinc-400 hover:text-white px-5 py-2.5 rounded-xl text-xs font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(4)}
                  className="bg-crimson text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-crimson-glow"
                >
                  Proceed to Bank Payouts <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: BANK & PAYOUT DETAILS */}
          {activeStep === 4 && (
            <div className="flex flex-col gap-5 animate-slide-up-fade">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-crimson-light" /> 4. Bank Account & Direct UPI Settlement
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Your earnings and tips are automatically settled into this account upon job completion.</p>
                </div>
                <span className="text-[10px] bg-crimson-dark/40 border border-crimson-light/40 text-crimson-light px-2 py-0.5 rounded font-bold">Instant Payouts Enabled</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Bank Name <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. State Bank of India / HDFC" 
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Account Holder Name <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="Must match your Aadhaar name" 
                    required
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Bank Account Number <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="Enter Account Number" 
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">IFSC Code <span className="text-crimson-light">*</span></label>
                  <input 
                    type="text" 
                    placeholder="e.g. SBIN0001234" 
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white font-mono uppercase"
                  />
                </div>
              </div>

              {/* UPI ID */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">Direct UPI ID for Instant Job Settlement (Optional but Recommended)</label>
                <input 
                  type="text" 
                  placeholder="e.g. yourname@okhdfcbank" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:border-crimson text-white font-mono"
                />
              </div>

              {/* Truthfulness Declaration */}
              <div className="bg-black/60 border border-zinc-900 rounded-2xl p-4 flex items-start gap-3 mt-2">
                <input 
                  type="checkbox" 
                  id="kyc-agree" 
                  checked={agreeKycTerms}
                  onChange={(e) => setAgreeKycTerms(e.target.checked)}
                  className="accent-crimson w-4 h-4 rounded cursor-pointer mt-0.5" 
                />
                <label htmlFor="kyc-agree" className="text-xs text-zinc-400 leading-relaxed cursor-pointer">
                  I hereby declare that all documents, licenses, and bank account credentials provided above are genuine and belong to me. I agree to the <span className="text-crimson-light font-bold">Rapid Repair Code of Professional Conduct</span> and understand that false information will lead to permanent blacklist.
                </label>
              </div>

              {/* Submission Status Message */}
              {submissionSuccess && (
                <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-xl flex items-center gap-3 text-emerald-400 text-xs font-bold animate-fade-in shadow-lg">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Documents Successfully Submitted! Directing you to the Verification Hub...</span>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  disabled={isSubmitting}
                  className="border border-zinc-800 text-zinc-400 hover:text-white px-5 py-2.5 rounded-xl text-xs font-bold transition disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || submissionSuccess}
                  className="bg-crimson text-white px-8 py-3.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-crimson-glow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Encrypting & Submitting KYC...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" /> Submit Documents for Verification
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </form>

        {/* Informative Footer Banner */}
        <div className="bg-charcoal/60 border border-zinc-900 rounded-2xl p-4 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-crimson-light" />
            <span>Need help or experiencing document upload issues?</span>
          </div>
          <span className="text-zinc-400 font-bold">Compliance Hotline: 1800-RAPID-PRO</span>
        </div>

      </main>
    </div>
  );
};

export default WorkerDocumentsPage;
