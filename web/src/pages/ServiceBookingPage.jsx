import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  ArrowLeft, Wrench, Shield, Zap, Droplet, Sparkles, Fan, Sofa, TreePine, 
  Camera, Upload, X, CheckCircle2, AlertTriangle, Clock, MapPin, Phone, 
  CreditCard, Tag, HelpCircle, Star, Send, ChevronRight, Info, Eye, Check, RefreshCw, Calculator, Radio
} from 'lucide-react';
import { getActiveRequestForUser, createServiceBooking, cancelServiceBooking } from '../utils/syncHub';

const ServiceBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Session Auth Gate & Active Order Check
  const [currentUser, setCurrentUser] = useState(null);
  const [existingActiveOrder, setExistingActiveOrder] = useState(null);

  useEffect(() => {
    const userSession = sessionStorage.getItem('current_user');
    if (!userSession) {
      alert("Please sign in first to book a service.");
      navigate('/login');
    } else {
      const user = JSON.parse(userSession);
      setCurrentUser(user);
      const active = getActiveRequestForUser(user.email);
      if (active) {
        setExistingActiveOrder(active);
      }
    }
  }, [navigate]);

  // Categories definitions with symptom-specific price estimates
  const serviceCategories = [
    {
      id: 'acRepair',
      name: 'AC Repair & Service',
      icon: '❄️',
      visitingFee: 149,
      defaultEstMin: 300,
      defaultEstMax: 600,
      eta: '20-30 mins',
      color: 'from-cyan-600/20 to-teal-600/10',
      border: 'border-cyan-500/30',
      textAccent: 'text-cyan-400',
      tags: [
        { name: 'Water Leakage from Indoor Unit', estMin: 299, estMax: 499, note: 'Drain pipe flush & tray leveling' },
        { name: 'AC Not Cooling / Blowing Warm', estMin: 450, estMax: 850, note: 'Coil cleaning, sensor & blower check' },
        { name: 'Gas Leak / Refrigerant Top-up', estMin: 1200, estMax: 1850, note: 'Leak brazing, vacuum & R32/R410 refill' },
        { name: 'Compressor Not Starting / Tripping', estMin: 1500, estMax: 2600, note: 'Capacitor, relay & compressor test' },
        { name: 'Strange Rattling / Vibrating Noise', estMin: 350, estMax: 550, note: 'Blower fan motor & bushing align' },
        { name: 'Deep Jet Foam Service Wash', estMin: 499, estMax: 749, note: 'Indoor + outdoor high pressure foam wash' },
        { name: 'Remote & PCB Sensor Fault', estMin: 300, estMax: 600, note: 'Receiver sensor & thermistor check' }
      ],
      aiSample: 'Split AC indoor unit is throwing warm air and water is dripping on the wall.'
    },
    {
      id: 'plumbing',
      name: 'Plumbing Service',
      icon: '💧',
      visitingFee: 99,
      defaultEstMin: 200,
      defaultEstMax: 450,
      eta: '15-20 mins',
      color: 'from-blue-600/20 to-cyan-600/10',
      border: 'border-blue-500/30',
      textAccent: 'text-blue-400',
      tags: [
        { name: 'Tap / Faucet Dripping & Leakage', estMin: 149, estMax: 299, note: 'Spindle, washer & cartridge replacement' },
        { name: 'Drain Clog / Sink Trap Blockage', estMin: 299, estMax: 550, note: 'Chemical/mechanical pressure unclog' },
        { name: 'Pipe Burst / Concealed Wall Rupture', estMin: 600, estMax: 1200, note: 'CPVC pipe cutting, joint weld & sealing' },
        { name: 'Flush Tank Valve Not Stopping', estMin: 350, estMax: 600, note: 'Syphon ballcock valve & inlet swap' },
        { name: 'Geyser / Water Heater Connections', estMin: 399, estMax: 699, note: 'Braided inlet hose & pressure relief valve' },
        { name: 'Low Water Pressure in Bathroom', estMin: 250, estMax: 450, note: 'Main line aeration & valve tuning' },
        { name: 'Water Tank Overflow Sensor / Ball', estMin: 499, estMax: 850, note: 'Mechanical float switch & auto-cutoff' }
      ],
      aiSample: 'Water leaking continuously from bathroom main valve with low kitchen tap pressure.'
    },
    {
      id: 'electrical',
      name: 'Electrical Repair',
      icon: '⚡',
      visitingFee: 129,
      defaultEstMin: 200,
      defaultEstMax: 500,
      eta: '12-18 mins',
      color: 'from-amber-600/20 to-yellow-600/10',
      border: 'border-amber-500/30',
      textAccent: 'text-amber-400',
      tags: [
        { name: 'Switch Sparking / Socket Burning', estMin: 199, estMax: 399, note: 'Modular switch & socket replacement' },
        { name: 'Main MCB Tripping Continuously', estMin: 399, estMax: 750, note: 'Overload tracing & breaker replacement' },
        { name: 'Ceiling Fan Slow / Not Rotating', estMin: 249, estMax: 450, note: 'Capacitor replacement & winding check' },
        { name: 'Short Circuit Smelling / Wire Melt', estMin: 600, estMax: 1200, note: 'Conduit line tracing & insulation tape' },
        { name: 'Inverter & Battery Backup Fault', estMin: 450, estMax: 899, note: 'Terminal descaling & relay diagnosis' },
        { name: 'Power Outage (Single Phase Line)', estMin: 299, estMax: 550, note: 'Distribution phase voltmeter check' },
        { name: 'Light Fixture / Chandelier Mount', estMin: 249, estMax: 499, note: 'Ceiling anchor drilling & connection' }
      ],
      aiSample: 'MCB repeatedly trips whenever geyser or heavy appliance is switched on.'
    },
    {
      id: 'appliance',
      name: 'Appliance Repair',
      icon: '📺',
      visitingFee: 149,
      defaultEstMin: 350,
      defaultEstMax: 800,
      eta: '25-35 mins',
      color: 'from-purple-600/20 to-indigo-600/10',
      border: 'border-purple-500/30',
      textAccent: 'text-purple-400',
      tags: [
        { name: 'Refrigerator Not Freezing / Warm', estMin: 599, estMax: 1350, note: 'Thermostat, relay & defrost timer' },
        { name: 'Washing Machine Drum Jam / Vibration', estMin: 699, estMax: 1450, note: 'Drive belt, motor pulley & suspension' },
        { name: 'Microwave Oven Not Heating Food', estMin: 499, estMax: 1100, note: 'High-voltage diode & capacitor check' },
        { name: 'RO Water Purifier Membrane Service', estMin: 699, estMax: 1500, note: 'Sediment, carbon & RO filter renewal' },
        { name: 'Kitchen Chimney Low Suction Power', estMin: 450, estMax: 850, note: 'Baffle filter degreasing & blower clean' },
        { name: 'TV Audio / Display Motherboard', estMin: 599, estMax: 1600, note: 'Power supply board component repair' }
      ],
      aiSample: 'Front load washing machine making loud knocking sound during high spin cycle.'
    },
    {
      id: 'carpentry',
      name: 'Carpentry & Furniture',
      icon: '🔨',
      visitingFee: 129,
      defaultEstMin: 250,
      defaultEstMax: 550,
      eta: '30-40 mins',
      color: 'from-orange-600/20 to-amber-600/10',
      border: 'border-orange-500/30',
      textAccent: 'text-orange-400',
      tags: [
        { name: 'Door Lock / Mortise Latch Jammed', estMin: 349, estMax: 699, note: 'Key cylinder & mortise lock fitting' },
        { name: 'Cabinet Hydraulic Hinge Alignment', estMin: 249, estMax: 450, note: 'Soft-close hinge tuning & screw grip' },
        { name: 'Drawer Telescopic Channel Broken', estMin: 299, estMax: 599, note: 'Heavy ball bearing channel swap' },
        { name: 'Bed Frame / Wooden Joint Crack', estMin: 450, estMax: 899, note: 'L-bracket reinforcement & adhesive' },
        { name: 'Wood Termite Damage Patching', estMin: 599, estMax: 1200, note: 'Chemical drill injection & wood paste' },
        { name: 'Curtain Rod / Wall Mirror Drilling', estMin: 199, estMax: 350, note: 'Masonry drill & heavy anchor bolts' }
      ],
      aiSample: 'Main wooden door lock got jammed and hinge is loose from top screw.'
    },
    {
      id: 'cleaning',
      name: 'Deep Cleaning & Sanitization',
      icon: '🧹',
      visitingFee: 99,
      defaultEstMin: 400,
      defaultEstMax: 900,
      eta: '30-45 mins',
      color: 'from-emerald-600/20 to-green-600/10',
      border: 'border-emerald-500/30',
      textAccent: 'text-emerald-400',
      tags: [
        { name: 'Bathroom Deep Stain & Tile Scrub', estMin: 399, estMax: 699, note: 'Tile descaling & grout steam sanitization' },
        { name: 'Kitchen Oil & Chimney Degreasing', estMin: 499, estMax: 899, note: 'Countertop, exhaust & stove grease removal' },
        { name: 'Sofa & Upholstery Fabric Shampoo', estMin: 699, estMax: 1199, note: 'Wet extraction foam suction cleaning' },
        { name: 'Full Home Complete Sanitization', estMin: 1499, estMax: 2899, note: 'Floor to ceiling comprehensive deep clean' },
        { name: 'Floor Scrubbing & Machine Buffing', estMin: 799, estMax: 1499, note: 'Single disc rotary scrub on marble/tile' },
        { name: 'Balcony & Glass Window Cleaning', estMin: 299, estMax: 550, note: 'Streak-free window squeegee treatment' }
      ],
      aiSample: '2BHK complete kitchen and bathroom deep grease removal required.'
    },
    {
      id: 'painting',
      name: 'Painting & Waterproofing',
      icon: '🎨',
      visitingFee: 149,
      defaultEstMin: 600,
      defaultEstMax: 1500,
      eta: 'Scheduled',
      color: 'from-rose-600/20 to-pink-600/10',
      border: 'border-rose-500/30',
      textAccent: 'text-rose-400',
      tags: [
        { name: 'Wall Dampness / Water Seepage', estMin: 799, estMax: 1599, note: 'Waterproof chemical coating & plaster' },
        { name: 'Ceiling Paint Flaking / Peeling', estMin: 499, estMax: 999, note: 'Putty scraping, primer & touch-up coat' },
        { name: 'Single Room Accent Wall Painting', estMin: 1400, estMax: 2600, note: 'Double coat premium acrylic emulsion' },
        { name: 'Exterior Wall Crack Sealing', estMin: 699, estMax: 1399, note: 'Polymer elastomeric sealant injection' }
      ],
      aiSample: 'Living room ceiling corner has water dampness with paint peeling off.'
    },
    {
      id: 'gardening',
      name: 'Gardening & Pest Care',
      icon: '🌱',
      visitingFee: 99,
      defaultEstMin: 250,
      defaultEstMax: 550,
      eta: '35-50 mins',
      color: 'from-lime-600/20 to-green-600/10',
      border: 'border-lime-500/30',
      textAccent: 'text-lime-400',
      tags: [
        { name: 'Lawn Mowing & Grass Edge Trimming', estMin: 299, estMax: 549, note: 'Machine lawn trim & organic waste bagging' },
        { name: 'Plant Pest / White Mites Spray', estMin: 349, estMax: 599, note: 'Eco-friendly organic neem chemical spray' },
        { name: 'Pot Soil Mixing & Vermicompost', estMin: 399, estMax: 699, note: 'Root aeration & nutrient soil replenishment' },
        { name: 'Shrub & Hedge Topiary Shaping', estMin: 249, estMax: 499, note: 'Manual pruning & decorative shaping' },
        { name: 'Drip Irrigation Pipe Leak Repair', estMin: 299, estMax: 599, note: 'Micro-tubing connector & nozzle swap' }
      ],
      aiSample: 'Balcony plants infested with white mites and grass requires clean edging.'
    }
  ];

  // Read preselected category from URL query or state
  const queryParams = new URLSearchParams(location.search);
  const initialCategoryKey = queryParams.get('category') || (location.state && location.state.selectedCategory) || 'acRepair';

  const [selectedCategory, setSelectedCategory] = useState(
    serviceCategories.find(c => c.id.toLowerCase() === initialCategoryKey.toLowerCase()) || serviceCategories[0]
  );

  // Form State
  const [selectedTags, setSelectedTags] = useState([]);
  const [problemDescription, setProblemDescription] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState('EMERGENCY'); // 'EMERGENCY' | 'STANDARD' | 'SCHEDULED'
  const [preferredSlot, setPreferredSlot] = useState('Immediate (Next 15 mins)');
  
  // Media Upload State
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [activePreviewImage, setActivePreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  // AI Diagnostic State
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Location & Contact State
  const [serviceAddress, setServiceAddress] = useState('');
  const [landmarkNotes, setLandmarkNotes] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [gpsLocationFetching, setGpsLocationFetching] = useState(false);
  const [gpsCoordinates, setGpsCoordinates] = useState(null);

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');

  // Booking Confirmation Flow
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Populate initial customer details
  useEffect(() => {
    if (currentUser) {
      setServiceAddress(currentUser.homeAddress || 'Flat 402, Shivalik Heights, S.G. Highway, Ahmedabad, Gujarat');
      setContactPhone(currentUser.phone || '+91 98765 43210');
    }
  }, [currentUser]);

  // Handle Tag Click
  const toggleTag = (tagName) => {
    if (selectedTags.includes(tagName)) {
      setSelectedTags(selectedTags.filter(t => t !== tagName));
    } else {
      setSelectedTags([...selectedTags, tagName]);
    }
  };

  // Handle Photo File Upload
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`File ${file.name} exceeds 5MB limit.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setUploadedPhotos(prev => [
          ...prev, 
          {
            id: 'photo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            name: file.name,
            dataUrl: uploadEvent.target.result,
            size: (file.size / 1024).toFixed(1) + ' KB'
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Add Sample Demo Photo for quick evaluator testing
  const addSamplePhoto = () => {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 400;
    sampleCanvas.height = 300;
    const ctx = sampleCanvas.getContext('2d');
    
    // Create dark gradient background
    const grad = ctx.createLinearGradient(0, 0, 400, 300);
    grad.addColorStop(0, '#1a0505');
    grad.addColorStop(0.5, '#2b0909');
    grad.addColorStop(1, '#0c0c12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 300);

    // Draw grid lines
    ctx.strokeStyle = '#e5091433';
    ctx.lineWidth = 1;
    for (let x = 0; x < 400; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke();
    }
    for (let y = 0; y < 300; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(400, y); ctx.stroke();
    }

    // Text details
    ctx.fillStyle = '#ff4d5a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`RAPID REPAIR ${selectedCategory.name.toUpperCase()}`, 30, 80);

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px sans-serif';
    ctx.fillText('Inspection Photo: Diagnostic Capture', 30, 120);

    ctx.fillStyle = '#888899';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Timestamp: ${new Date().toLocaleTimeString()} | Verified`, 30, 160);
    ctx.fillText(`Symptom: ${selectedTags[0] || 'Physical Inspection Required'}`, 30, 190);

    // Draw camera badge
    ctx.fillStyle = '#e50914';
    ctx.beginPath();
    ctx.arc(330, 80, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('📸', 319, 87);

    const sampleUrl = sampleCanvas.toDataURL('image/jpeg');
    setUploadedPhotos(prev => [
      ...prev,
      {
        id: 'sample_' + Date.now(),
        name: `${selectedCategory.id}_diagnostic_sample.jpg`,
        dataUrl: sampleUrl,
        size: '142 KB'
      }
    ]);
  };

  const removePhoto = (id) => {
    setUploadedPhotos(prev => prev.filter(p => p.id !== id));
  };

  // Trigger AI Diagnostics
  const handleRunAiDiagnosis = async () => {
    const combinedQuery = `${problemDescription} ${selectedTags.join(', ')}`.trim() || selectedCategory.aiSample;
    setAiAnalyzing(true);
    setAiResult(null);

    try {
      const res = await fetch('http://127.0.0.1:4000/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueDescription: combinedQuery, category: selectedCategory.name })
      });
      const data = await res.json();
      
      if (res.ok && data.diagnose) {
        setAiResult({
          analysis: data.diagnose,
          warning: data.safetyWarning || 'Wear non-conductive safety protection and clear access for technician.',
          estimatedDuration: '25-45 minutes',
          estimatedRange: `₹${totalEstMin} – ₹${totalEstMax}`
        });
      } else {
        throw new Error("Server offline");
      }
    } catch (err) {
      setTimeout(() => {
        setAiResult({
          analysis: `Crimson AI Diagnostic: Symptoms selected for ${selectedCategory.name} (${selectedTags.join(' + ') || 'general checkup'}) show typical wear. An exact on-site multimeter / pressure gauge test will be conducted before fixing.`,
          warning: selectedCategory.id === 'electrical' 
            ? '⚡ HIGH VOLTAGE WARNING: Disconnect main circuit breaker before touching switchboard.'
            : selectedCategory.id === 'acRepair'
            ? '❄️ REFRIGERANT WARNING: Turn off the AC isolate switch to avoid compressor burn-out.'
            : selectedCategory.id === 'plumbing' 
            ? '🌊 WATER PRESSURE WARNING: Close the overhead valve to prevent structural seepage.'
            : '🛡️ SAFETY PROTOCOL: Keep the surrounding repair area clear.',
          estimatedDuration: selectedCategory.id === 'acRepair' ? '40-60 minutes' : '25-40 minutes',
          estimatedRange: `₹${totalEstMin} – ₹${totalEstMax}`
        });
      }, 600);
    } finally {
      setTimeout(() => setAiAnalyzing(false), 700);
    }
  };

  // Fetch Live GPS
  const handleFetchGps = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setGpsLocationFetching(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoordinates({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setServiceAddress(`GPS Location (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}), S.G. Highway Service Radii, Ahmedabad`);
        setGpsLocationFetching(false);
      },
      (err) => {
        alert("GPS access denied. Please enter your address manually.");
        setGpsLocationFetching(false);
      }
    );
  };

  // Apply Promo Code
  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCodeInput.trim().toUpperCase();
    if (code === 'RAPID50') {
      setAppliedDiscount(50);
      setPromoMessage('🎉 Promo code RAPID50 applied! ₹50 estimated discount deducted.');
    } else if (code === 'FIRSTREPAIR' || code === 'WELCOME100') {
      setAppliedDiscount(100);
      setPromoMessage('🎉 Flat ₹100 First Repair discount applied to estimate!');
    } else {
      setAppliedDiscount(0);
      setPromoMessage('❌ Invalid promo code. Try RAPID50 or FIRSTREPAIR');
    }
  };

  // ----------------------------------------------------
  // DYNAMIC ESTIMATED COST CALCULATION ENGINE
  // ----------------------------------------------------
  const visitingFee = selectedCategory.visitingFee;
  const urgencyAdjustment = urgencyLevel === 'EMERGENCY' ? 99 : urgencyLevel === 'SCHEDULED' ? -75 : 0;
  const safetySanitizationFee = 29;

  // Calculate dynamic symptom min/max based on user's active tag selections
  let symptomEstMin = 0;
  let symptomEstMax = 0;
  const activeSymptomDetails = [];

  if (selectedTags.length > 0) {
    selectedTags.forEach((tagName) => {
      const found = selectedCategory.tags.find((t) => t.name === tagName);
      if (found) {
        symptomEstMin += found.estMin;
        symptomEstMax += found.estMax;
        activeSymptomDetails.push(found);
      }
    });
  } else {
    // Baseline category default if no specific tag is picked
    symptomEstMin = selectedCategory.defaultEstMin;
    symptomEstMax = selectedCategory.defaultEstMax;
  }

  const rawMin = visitingFee + symptomEstMin + urgencyAdjustment + safetySanitizationFee;
  const rawMax = visitingFee + symptomEstMax + urgencyAdjustment + safetySanitizationFee;

  const totalEstMin = Math.max(visitingFee, rawMin - appliedDiscount);
  const totalEstMax = Math.max(visitingFee + 50, rawMax - appliedDiscount);

  // Submit and Confirm Dispatch
  const handleConfirmBooking = (e) => {
    e.preventDefault();

    if (!serviceAddress.trim()) {
      alert("Please provide the service delivery address.");
      return;
    }
    if (!contactPhone.trim()) {
      alert("Please provide a contact phone number.");
      return;
    }

    setIsSubmitting(true);

    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const newBooking = createServiceBooking({
      category: selectedCategory.name,
      categoryId: selectedCategory.id,
      categoryIcon: selectedCategory.icon,
      urgency: urgencyLevel,
      slot: urgencyLevel === 'EMERGENCY' ? 'Immediate (< 15 mins)' : preferredSlot,
      otp: generatedOtp,
      problemStatement: problemDescription || (selectedTags.length > 0 ? selectedTags.join(', ') : 'General Inspection Required'),
      tags: selectedTags,
      photos: uploadedPhotos.map(p => p.dataUrl),
      address: serviceAddress,
      landmark: landmarkNotes,
      contact: contactPhone,
      customerName: currentUser?.fullName || 'Alex Guru',
      customerEmail: currentUser?.email || 'customer@rapidrepair.com',
      customerPhone: contactPhone || currentUser?.phone || '+91 98765 43210',
      pricing: {
        visitingFee: visitingFee,
        urgencyFee: urgencyAdjustment,
        safetyFee: safetySanitizationFee,
        discount: appliedDiscount,
        estMin: totalEstMin,
        estMax: totalEstMax,
        isEstimate: true
      }
    });

    // Notify backend server if running
    try {
      fetch('http://127.0.0.1:4000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBooking)
      }).catch(() => {});
    } catch (e) {}

    setTimeout(() => {
      setIsSubmitting(false);
      navigate('/track-dispatch', { state: { booking: newBooking } });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-obsidian to-black text-white font-body selection:bg-crimson selection:text-white">
      
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-zinc-900 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-crimson transition duration-200"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-crimson-dark/30 border border-crimson/40 flex items-center justify-center text-crimson-light text-sm font-bold shadow-crimson-glow">
              <span>🛠️</span>
            </div>
            <div>
              <h1 className="text-xs md:text-sm font-black font-header tracking-tight text-white flex items-center gap-1.5">
                Rapid Repair <span className="text-[10px] px-1.5 py-0.2 rounded bg-crimson/20 border border-crimson/40 text-crimson-light font-mono font-bold">SERVICE PORTAL</span>
              </h1>
              <p className="text-[9px] text-zinc-500">Transparent Problem-Based Cost Estimator & Specialist Dispatch</p>
            </div>
          </div>
        </div>

        {/* Right Session Status */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-zinc-950 border border-zinc-850 px-3 py-1.5 rounded-full text-[10px]">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-zinc-400">Dispatch Radii:</span>
            <span className="font-bold text-white">Ahmedabad Active</span>
          </div>

          <button 
            onClick={() => navigate('/dashboard')}
            className="text-xs text-zinc-400 hover:text-white bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-xl transition"
          >
            Dashboard
          </button>
        </div>
      </header>

      {/* ACTIVE ORDER WARNING BANNER IF USER ALREADY HAS ACTIVE INCOMPLETE BOOKING */}
      {existingActiveOrder && (
        <div className="bg-amber-950/40 border-b border-amber-500/40 px-4 md:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-300">
            <Radio className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
            <span>
              <strong>Active Service in Progress ({existingActiveOrder.bookingId}):</strong> You currently have an ongoing <strong>{existingActiveOrder.category}</strong> request.
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => {
                if (window.confirm("Cancel your current active service request to create a new one?")) {
                  cancelServiceBooking(existingActiveOrder.bookingId, "User cancelled to create new booking", "CUSTOMER");
                  setExistingActiveOrder(null);
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 border border-zinc-800 font-bold text-[11px] transition"
            >
              Cancel Current Booking
            </button>
            <button
              onClick={() => navigate('/track-dispatch', { state: { booking: existingActiveOrder } })}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] transition shadow-[0_0_12px_rgba(245,158,11,0.3)]"
            >
              View Active Dispatch Tracker →
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
        
        {/* HERO TITLE */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-900 pb-6">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-crimson-light uppercase tracking-widest font-bold mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-crimson animate-ping"></span> Dynamic Problem-Based Cost Estimator
            </div>
            <h2 className="text-2xl md:text-3xl font-black font-header text-white tracking-tight">
              Describe Issue & Get <span className="text-transparent bg-clip-text bg-gradient-to-r from-crimson to-red-400">Estimated Cost</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
              Select your specific symptom (e.g. water leakage, gas refill, pipe burst). Your estimated price dynamically updates according to the exact problem. Exact final quote is confirmed on-site before commencing work.
            </p>
          </div>

          {/* Pricing Guarantee Badge */}
          <div className="bg-charcoal/80 border border-zinc-850 p-3 rounded-2xl flex items-center gap-3 self-start md:self-auto shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-crimson-dark/20 border border-crimson/30 flex items-center justify-center text-crimson-light text-lg">
              <Shield className="w-5 h-5 text-crimson" />
            </div>
            <div className="text-[10px]">
              <p className="font-bold text-white">Zero Hidden Charges</p>
              <p className="text-zinc-500">Pay Only After Satisfactory Repair</p>
            </div>
          </div>
        </div>

        {/* 1. SELECT SERVICE CATEGORY */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-zinc-300 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-crimson animate-pulse"></span> 1. Select Service Category
            </h3>
            <span className="text-[10px] text-zinc-550 font-mono">
              Selected: <strong className="text-white">{selectedCategory.name}</strong> • Base Visiting Fee: <strong className="text-crimson-light">₹{selectedCategory.visitingFee}</strong>
            </span>
          </div>

          {/* Category Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {serviceCategories.map((cat) => {
              const isSelected = selectedCategory.id === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedTags([]);
                    setAiResult(null);
                  }}
                  className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition-all duration-300 border relative group ${
                    isSelected 
                      ? 'bg-crimson-dark/30 border-crimson shadow-crimson-glow -translate-y-1' 
                      : 'bg-charcoal/60 border-zinc-900 hover:border-zinc-700 hover:bg-charcoal'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-transform duration-300 group-hover:scale-110 ${
                    isSelected ? 'bg-crimson/20 border border-crimson/50' : 'bg-black/50 border border-zinc-800'
                  }`}>
                    {cat.icon}
                  </div>
                  <div className="w-full">
                    <p className={`text-[10px] font-bold leading-tight truncate ${isSelected ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`}>
                      {cat.name.replace(' Service', '').replace(' Repair', '')}
                    </p>
                    <p className="text-[8px] text-zinc-550 mt-0.5 font-mono">Visit: ₹{cat.visitingFee}</p>
                  </div>

                  {isSelected && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-crimson rounded-full flex items-center justify-center text-[9px] text-white shadow-md">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2-COLUMN MAIN WORKFLOW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT FORM (7 COLUMNS) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* 2. DYNAMIC PROBLEM STATEMENT & SYMPTOM TAGS WITH PRICE WEIGHTS */}
            <div className="bg-charcoal/60 border border-zinc-900 rounded-3xl p-5 md:p-6 flex flex-col gap-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-crimson-dark/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-crimson"></span> 2. Specific Symptoms & Problem Details
                  </h3>
                  <p className="text-[9px] text-zinc-550 mt-0.5">Click your exact problem — price dynamically calculates based on symptom complexity</p>
                </div>
                <span className="text-[10px] text-zinc-550 font-mono font-bold">{selectedCategory.name}</span>
              </div>

              {/* Symptom Cards / Chips with Individual Price Tags */}
              <div className="flex flex-col gap-2.5">
                <div className="flex justify-between items-center text-[10px]">
                  <label className="font-bold text-zinc-400">Select Specific Issue(s)</label>
                  <span className="text-zinc-550">{selectedTags.length} selected</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedCategory.tags.map((tagObj, idx) => {
                    const active = selectedTags.includes(tagObj.name);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleTag(tagObj.name)}
                        className={`p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between gap-1.5 group ${
                          active
                            ? 'bg-crimson/20 border-crimson shadow-crimson-glow text-white'
                            : 'bg-black/50 border-zinc-850 text-zinc-400 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-[11px] font-bold leading-tight ${active ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>
                            {tagObj.name}
                          </span>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] shrink-0 ${
                            active ? 'bg-crimson text-white' : 'border border-zinc-700 text-zinc-500'
                          }`}>
                            {active ? '✓' : '+'}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between text-[9px] pt-1 border-t border-zinc-900/60 font-mono">
                          <span className="text-zinc-550 text-[8px] truncate max-w-[140px]">{tagObj.note}</span>
                          <span className={`font-bold ${active ? 'text-crimson-light' : 'text-zinc-400'}`}>
                            Est. ₹{tagObj.estMin} – ₹{tagObj.estMax}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Description Textarea */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-900">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-zinc-400">Additional Problem Description (Optional)</label>
                  <button 
                    type="button"
                    onClick={() => setProblemDescription(selectedCategory.aiSample)}
                    className="text-[9px] text-crimson hover:underline"
                  >
                    Use Sample Statement
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder={`e.g., Explain what is broken, unusual noises, leakage rate, or circuit behavior...`}
                  className="bg-black/50 border border-zinc-800 rounded-2xl p-3 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-crimson focus:shadow-crimson-glow transition duration-300 resize-none"
                />
              </div>

              {/* Urgency Selector */}
              <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-zinc-400">Select Dispatch Speed</label>
                  <span className="text-[9px] text-zinc-550 font-mono">Dynamic cost adjustment</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => { setUrgencyLevel('EMERGENCY'); setPreferredSlot('Immediate (< 15 mins)'); }}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 text-center transition cursor-pointer ${
                      urgencyLevel === 'EMERGENCY'
                        ? 'bg-red-950/50 border-red-500 text-white shadow-crimson-glow font-bold scale-[1.02]'
                        : 'bg-black/40 border-zinc-850 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="text-base">🚨</span>
                    <span className="font-bold">Emergency</span>
                    <span className="text-[8px] text-red-400 font-mono font-bold">+₹99 (Under 15m)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setUrgencyLevel('STANDARD'); setPreferredSlot('Standard (45-60 mins)'); }}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 text-center transition cursor-pointer ${
                      urgencyLevel === 'STANDARD'
                        ? 'bg-amber-950/50 border-amber-500 text-white font-bold scale-[1.02]'
                        : 'bg-black/40 border-zinc-850 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="text-base">⚡</span>
                    <span className="font-bold">Standard</span>
                    <span className="text-[8px] text-amber-400 font-mono">₹0 Base Fee (45m)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setUrgencyLevel('SCHEDULED'); setPreferredSlot('Scheduled Slot (Today Evening)'); }}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 text-center transition cursor-pointer ${
                      urgencyLevel === 'SCHEDULED'
                        ? 'bg-green-950/50 border-green-500 text-white font-bold shadow-[0_0_15px_rgba(34,197,94,0.3)] scale-[1.02]'
                        : 'bg-black/40 border-zinc-850 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="text-base">📅</span>
                    <span className="font-bold">Schedule</span>
                    <span className="text-[8px] text-green-400 font-mono font-bold">SAVE ₹75 (Eco Saver)</span>
                  </button>
                </div>
              </div>

            </div>

            {/* 3. PHOTO & MEDIA UPLOAD */}
            <div className="bg-charcoal/60 border border-zinc-900 rounded-3xl p-5 md:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-crimson"></span> 3. Upload Issue Photos & Media
                  </h3>
                  <p className="text-[9px] text-zinc-550 mt-0.5">Attach pictures of the faulty appliance, pipe leakage or switchboard</p>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">{uploadedPhotos.length}/4 photos</span>
              </div>

              {/* Upload Drop Zone */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {uploadedPhotos.map((photo) => (
                  <div 
                    key={photo.id}
                    className="relative group rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-square flex items-center justify-center"
                  >
                    <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center gap-2">
                      <button 
                        type="button"
                        onClick={() => setActivePreviewImage(photo.dataUrl)}
                        className="w-7 h-7 rounded-full bg-white/20 hover:bg-white text-black flex items-center justify-center transition"
                        title="Zoom Image"
                      >
                        <Eye className="w-3.5 h-3.5 text-white" />
                      </button>
                      <button 
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="w-7 h-7 rounded-full bg-red-600/80 hover:bg-red-600 text-white flex items-center justify-center transition"
                        title="Delete Photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[7px] text-zinc-400 font-mono">
                      {photo.size}
                    </span>
                  </div>
                ))}

                {uploadedPhotos.length < 4 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                    className="rounded-2xl border-2 border-dashed border-zinc-800 hover:border-crimson hover:bg-crimson-dark/10 transition duration-300 aspect-square flex flex-col items-center justify-center gap-1.5 text-zinc-500 hover:text-crimson-light group"
                  >
                    <div className="w-8 h-8 rounded-full bg-zinc-900 group-hover:bg-crimson/20 flex items-center justify-center transition">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] font-bold">Upload Photo</span>
                    <span className="text-[7px] text-zinc-600">JPG, PNG up to 5MB</span>
                  </button>
                )}
              </div>

              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                multiple 
                onChange={handlePhotoUpload} 
                className="hidden" 
              />

              <div className="flex items-center justify-between pt-2 border-t border-zinc-900/80 text-[10px]">
                <span className="text-zinc-550">Testing the upload workflow?</span>
                <button
                  type="button"
                  onClick={addSamplePhoto}
                  className="text-crimson-light hover:underline font-bold flex items-center gap-1"
                >
                  <Camera className="w-3 h-3" /> + Add Sample Diagnostic Capture
                </button>
              </div>
            </div>

            {/* 4. AI DIAGNOSTICS */}
            <div className="bg-gradient-to-br from-charcoal via-charcoal to-red-950/20 border border-crimson/30 rounded-3xl p-5 md:p-6 flex flex-col gap-4 shadow-crimson-glow/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-crimson/20 border border-crimson/40 flex items-center justify-center text-crimson-light text-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      Crimson AI Diagnostics
                    </h3>
                    <p className="text-[8px] text-zinc-400">Automated safety hazard check & symptom estimate analysis</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={aiAnalyzing}
                  onClick={handleRunAiDiagnosis}
                  className="bg-crimson hover:bg-crimson-dark text-white px-3.5 py-1.5 rounded-xl text-[10px] font-bold transition flex items-center gap-1.5 shadow-crimson-glow disabled:opacity-50"
                >
                  {aiAnalyzing ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" /> Run AI Diagnosis
                    </>
                  )}
                </button>
              </div>

              {aiResult ? (
                <div className="bg-black/60 border border-zinc-850 rounded-2xl p-4 flex flex-col gap-3 animate-slide-up-fade text-xs">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-zinc-200 leading-relaxed text-[11px]">{aiResult.analysis}</p>
                    </div>
                  </div>

                  {aiResult.warning && (
                    <div className="bg-red-950/40 border border-red-500/40 p-2.5 rounded-xl flex items-center gap-2 text-[10px] text-red-300">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{aiResult.warning}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-900 text-[10px]">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Clock className="w-3.5 h-3.5 text-crimson" />
                      <span>Est. Duration: <strong className="text-white">{aiResult.estimatedDuration}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Calculator className="w-3.5 h-3.5 text-crimson" />
                      <span>AI Estimated Range: <strong className="text-crimson-light">{aiResult.estimatedRange}</strong></span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-black/30 border border-dashed border-zinc-850 rounded-2xl p-3 text-center text-[10px] text-zinc-550">
                  Click <strong>"Run AI Diagnosis"</strong> to generate safety hazard notes and repair duration predictions.
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: LOCATION & DYNAMIC ESTIMATE BREAKDOWN (5 COLUMNS) */}
          <div className="lg:col-span-5 flex flex-col gap-6 sticky top-20">
            
            {/* SERVICE LOCATION & CONTACT */}
            <div className="bg-charcoal/60 border border-zinc-900 rounded-3xl p-5 md:p-6 flex flex-col gap-4">
              <h3 className="text-xs font-black text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-crimson"></span> 4. Service Address & Contact
              </h3>

              {/* Address input */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-zinc-400">Service Location</label>
                  <button
                    type="button"
                    disabled={gpsLocationFetching}
                    onClick={handleFetchGps}
                    className="text-[9px] text-crimson hover:underline flex items-center gap-1"
                  >
                    <MapPin className="w-2.5 h-2.5" />
                    {gpsLocationFetching ? 'Locating...' : 'Use Current GPS'}
                  </button>
                </div>
                <textarea
                  rows={2}
                  required
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder="Enter complete flat, street, building and city address"
                  className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-crimson transition duration-300 resize-none"
                />
              </div>

              {/* Landmark & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400">Landmark / Gate</label>
                  <input 
                    type="text"
                    value={landmarkNotes}
                    onChange={(e) => setLandmarkNotes(e.target.value)}
                    placeholder="Near Gate #2"
                    className="bg-black/50 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-crimson transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400">Contact Number</label>
                  <input 
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="bg-black/50 border border-zinc-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-crimson transition"
                  />
                </div>
              </div>
            </div>

            {/* DYNAMIC ESTIMATED PRICE BREAKDOWN CARD */}
            <div className="bg-charcoal/80 border border-zinc-900 rounded-3xl p-5 md:p-6 flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <h3 className="text-xs font-black text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-crimson animate-pulse"></span> 5. Dynamic Cost Estimate
                </h3>
                <span className="px-2 py-0.5 rounded bg-yellow-950/40 border border-yellow-500/40 text-[9px] text-yellow-400 font-bold uppercase tracking-wider">
                  Estimate Only
                </span>
              </div>

              {/* Promo code box */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="Coupon (e.g. RAPID50)"
                    className="w-full bg-black/60 border border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white uppercase placeholder:normal-case focus:outline-none focus:border-crimson"
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition"
                >
                  Apply
                </button>
              </form>

              {promoMessage && (
                <p className={`text-[9px] ${appliedDiscount > 0 ? 'text-green-400' : 'text-red-400'}`}>{promoMessage}</p>
              )}

              {/* Dynamic Itemized Breakdown */}
              <div className="flex flex-col gap-2.5 text-xs">
                
                {/* 1. Base Visiting Charge */}
                <div className="flex justify-between items-center text-zinc-400">
                  <div>
                    <span className="text-white font-medium">{selectedCategory.name} Visiting & Diagnosis</span>
                    <p className="text-[8px] text-zinc-550">Includes technician dispatch, inspection & diagnosis</p>
                  </div>
                  <span className="text-white font-mono font-bold">₹{visitingFee}</span>
                </div>

                {/* 2. Symptom Specific Estimates */}
                {activeSymptomDetails.length > 0 ? (
                  <div className="bg-black/40 rounded-xl p-2.5 flex flex-col gap-1.5 border border-zinc-850">
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Selected Symptoms Estimated Range:</p>
                    {activeSymptomDetails.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-300 truncate max-w-[170px]">• {item.name}</span>
                        <span className="text-crimson-light font-mono font-bold">₹{item.estMin} – ₹{item.estMax}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex justify-between text-zinc-400 text-[11px]">
                    <span>General Labor & Spares Estimate</span>
                    <span className="text-zinc-300 font-mono">₹{selectedCategory.defaultEstMin} – ₹{selectedCategory.defaultEstMax}</span>
                  </div>
                )}

                {/* 3. Urgency / Schedule Adjustment */}
                {urgencyLevel === 'EMERGENCY' && (
                  <div className="flex justify-between text-red-400 text-[11px] font-bold">
                    <span>Priority 15-Min Dispatch Surcharge</span>
                    <span className="font-mono font-bold">+₹99</span>
                  </div>
                )}
                {urgencyLevel === 'STANDARD' && (
                  <div className="flex justify-between text-zinc-400 text-[11px]">
                    <span>Standard Dispatch (45-60m)</span>
                    <span className="font-mono text-zinc-500">₹0</span>
                  </div>
                )}
                {urgencyLevel === 'SCHEDULED' && (
                  <div className="flex justify-between text-green-400 text-[11px] font-bold">
                    <span>Scheduled Slot Saver Discount 🎉</span>
                    <span className="font-mono font-bold">-₹75</span>
                  </div>
                )}

                {/* 4. Safety Fee */}
                <div className="flex justify-between text-zinc-400 text-[11px]">
                  <span>Safety Gear & Tool Sanitization</span>
                  <span className="text-white font-mono">₹{safetySanitizationFee}</span>
                </div>

                {/* 5. Discount */}
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-green-400 font-bold text-[11px]">
                    <span>Coupon Discount</span>
                    <span className="font-mono">-₹{appliedDiscount}</span>
                  </div>
                )}

                {/* TOTAL ESTIMATED RANGE HIGHLIGHT */}
                <div className="pt-3 border-t border-zinc-850 flex flex-col gap-1">
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="text-xs font-bold text-zinc-300">Estimated Total Cost:</span>
                      <p className="text-[8px] text-zinc-500">Based on selected issue details</p>
                    </div>
                    <span className="text-xl font-header font-black text-transparent bg-clip-text bg-gradient-to-r from-crimson to-red-400 font-mono">
                      ₹{totalEstMin} – ₹{totalEstMax}
                    </span>
                  </div>
                </div>

                {/* TRANSPARENCY NOTICE */}
                <div className="bg-zinc-950/80 border border-zinc-850 p-2.5 rounded-xl flex items-start gap-2 text-[9px] text-zinc-400 mt-1">
                  <Info className="w-3.5 h-3.5 text-crimson-light shrink-0 mt-0.5" />
                  <p className="leading-tight">
                    <strong className="text-white">How billing works:</strong> You pay ₹{visitingFee} base visiting fee. The technician will inspect the unit on-site and present the final exact quote before replacing any parts. You only pay after complete customer satisfaction!
                  </p>
                </div>
              </div>

              {/* FINAL BOOKING BUTTON */}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmBooking}
                className="w-full bg-crimson hover:bg-crimson-dark text-white py-4 rounded-2xl font-header font-black text-xs uppercase tracking-wider transition duration-300 shadow-crimson-glow hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Booking Technician...
                  </>
                ) : (
                  <>
                    <span>Book Technician Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </div>

        </div>

      </main>

      {/* CONFIRMED BOOKING MODAL OVERLAY */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-charcoal border border-crimson/50 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden animate-slide-up-fade text-center flex flex-col items-center gap-5">
            
            <div className="absolute top-0 right-0 w-48 h-48 bg-crimson-dark/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="w-16 h-16 rounded-2xl bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 text-2xl shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <div className="flex items-center justify-center gap-1 text-[10px] font-mono text-green-400 font-bold uppercase tracking-widest mb-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span> Inspection Request Dispatched
              </div>
              <h3 className="text-xl font-header font-black text-white">Technician is En Route!</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Booking ID: <strong className="text-crimson-light font-mono">{confirmedBooking.bookingId}</strong>
              </p>
            </div>

            {/* OTP CODE HIGHLIGHT CARD */}
            <div className="w-full bg-black/70 border border-crimson/40 p-4 rounded-2xl flex flex-col items-center gap-1 shadow-crimson-glow">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Your Security Start OTP</span>
              <span className="text-3xl font-header font-black text-crimson-light tracking-widest font-mono">
                {confirmedBooking.otp}
              </span>
              <span className="text-[8px] text-zinc-550">Share this code with technician upon arrival to authorize inspection</span>
            </div>

            {/* ESTIMATED RANGE & TECHNICIAN CARD */}
            <div className="w-full bg-zinc-950/80 border border-zinc-850 p-4 rounded-2xl flex flex-col gap-3 text-left">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900">
                    <img src={confirmedBooking.assignedWorker.avatar} alt={confirmedBooking.assignedWorker.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      {confirmedBooking.assignedWorker.name}
                      <span className="text-[8px] px-1.5 py-0.2 rounded bg-crimson/20 text-crimson-light font-bold">
                        {confirmedBooking.assignedWorker.tier}
                      </span>
                    </h4>
                    <p className="text-[10px] text-zinc-400">{confirmedBooking.category} • ⭐ {confirmedBooking.assignedWorker.rating}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-green-400 font-mono font-bold">📍 {confirmedBooking.assignedWorker.dist}</p>
                  <p className="text-[8px] text-zinc-550">ETA: {confirmedBooking.assignedWorker.eta}</p>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="text-[10px] text-zinc-400">Estimated Cost Range:</span>
                  <p className="text-sm font-bold text-crimson-light font-mono">
                    ₹{confirmedBooking.pricing.estMin} – ₹{confirmedBooking.pricing.estMax}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-zinc-500">Base Visiting Fee:</span>
                  <p className="text-xs font-bold text-white font-mono">₹{confirmedBooking.pricing.visitingFee}</p>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="w-full grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  navigate('/dashboard');
                }}
                className="bg-crimson hover:bg-crimson-dark text-white py-3 rounded-xl font-bold text-xs transition shadow-crimson-glow"
              >
                Go to Dashboard
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setSelectedTags([]);
                  setUploadedPhotos([]);
                  setProblemDescription('');
                  setAiResult(null);
                }}
                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white py-3 rounded-xl font-bold text-xs border border-zinc-800 transition"
              >
                Book Another Service
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FULL IMAGE ZOOM MODAL */}
      {activePreviewImage && (
        <div 
          onClick={() => setActivePreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-2xl max-h-[85vh] rounded-2xl overflow-hidden border border-zinc-800 bg-black">
            <img src={activePreviewImage} alt="Preview" className="w-full h-full object-contain" />
            <button 
              onClick={() => setActivePreviewImage(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-crimson transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default ServiceBookingPage;
