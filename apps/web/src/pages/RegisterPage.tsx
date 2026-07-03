import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Home, Wrench, ShieldCheck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../lib/api';

// ── Indian states & cities ────────────────────────────────────────────────
const INDIA_DATA: Record<string, string[]> = {
  'Andhra Pradesh': ['Visakhapatnam','Vijayawada','Guntur','Nellore','Kurnool','Tirupati'],
  'Arunachal Pradesh': ['Itanagar','Naharlagun','Pasighat'],
  'Assam': ['Guwahati','Silchar','Dibrugarh','Jorhat','Nagaon'],
  'Bihar': ['Patna','Gaya','Bhagalpur','Muzaffarpur','Darbhanga'],
  'Chhattisgarh': ['Raipur','Bhilai','Bilaspur','Korba','Durg'],
  'Goa': ['Panaji','Margao','Vasco da Gama','Mapusa'],
  'Gujarat': ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar','Jamnagar','Gandhinagar','Anand','Mehsana'],
  'Haryana': ['Faridabad','Gurgaon','Panipat','Ambala','Rohtak','Hisar','Karnal'],
  'Himachal Pradesh': ['Shimla','Dharamsala','Solan','Mandi','Kullu'],
  'Jharkhand': ['Ranchi','Jamshedpur','Dhanbad','Bokaro','Hazaribagh'],
  'Karnataka': ['Bengaluru','Mysuru','Hubballi','Mangaluru','Belagavi','Davangere'],
  'Kerala': ['Thiruvananthapuram','Kochi','Kozhikode','Thrissur','Kollam','Kannur'],
  'Madhya Pradesh': ['Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Sagar'],
  'Maharashtra': ['Mumbai','Pune','Nagpur','Nashik','Thane','Aurangabad','Solapur','Kolhapur','Navi Mumbai'],
  'Manipur': ['Imphal','Thoubal','Churachandpur'],
  'Meghalaya': ['Shillong','Tura'],
  'Mizoram': ['Aizawl','Lunglei'],
  'Nagaland': ['Kohima','Dimapur'],
  'Odisha': ['Bhubaneswar','Cuttack','Rourkela','Berhampur','Sambalpur','Puri'],
  'Punjab': ['Ludhiana','Amritsar','Jalandhar','Patiala','Bathinda','Mohali'],
  'Rajasthan': ['Jaipur','Jodhpur','Kota','Bikaner','Ajmer','Udaipur'],
  'Sikkim': ['Gangtok','Namchi'],
  'Tamil Nadu': ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Erode'],
  'Telangana': ['Hyderabad','Warangal','Nizamabad','Khammam','Karimnagar'],
  'Tripura': ['Agartala','Udaipur'],
  'Uttar Pradesh': ['Lucknow','Kanpur','Agra','Varanasi','Meerut','Prayagraj','Ghaziabad','Noida','Aligarh'],
  'Uttarakhand': ['Dehradun','Haridwar','Roorkee','Haldwani','Rudrapur'],
  'West Bengal': ['Kolkata','Howrah','Asansol','Siliguri','Durgapur'],
  'Delhi': ['New Delhi','North Delhi','South Delhi','East Delhi','West Delhi','Dwarka','Rohini'],
  'Jammu & Kashmir': ['Srinagar','Jammu','Anantnag','Baramulla'],
  'Ladakh': ['Leh','Kargil'],
  'Chandigarh': ['Chandigarh'],
  'Puducherry': ['Puducherry','Karaikal'],
};
const ALL_STATES = Object.keys(INDIA_DATA).sort();

const SERVICE_CATEGORIES = [
  'HOUSE_CLEANING','PLUMBING','ELECTRICAL',
  'AC_CLEANING','SOFA_CLEANING','GARDEN_CLEANING','GENERAL_REPAIR','OTHER',
];

// ── Password strength ─────────────────────────────────────────────────────
function getStrength(pw: string) {
  let s = 0;
  if (pw.length >= 8)  s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const map = ['','Very Weak','Weak','Fair','Strong','Very Strong'];
  const col = ['','bg-red-500','bg-orange-500','bg-yellow-500','bg-green-400','bg-emerald-400'];
  return { score: s, label: map[s] || '', color: col[s] || '' };
}

function generatePassword() {
  const u='ABCDEFGHJKLMNPQRSTUVWXYZ', l='abcdefghjkmnpqrstuvwxyz', d='23456789', s='@#$%!&*';
  const all=u+l+d+s;
  let pw=u[~~(Math.random()*u.length)]+l[~~(Math.random()*l.length)]+d[~~(Math.random()*d.length)]+s[~~(Math.random()*s.length)];
  for(let i=4;i<12;i++) pw+=all[~~(Math.random()*all.length)];
  return pw.split('').sort(()=>Math.random()-.5).join('');
}

// ── Schema ────────────────────────────────────────────────────────────────
const schema = z.object({
  role: z.enum(['USER','WORKER']),
  fullName: z.string().min(2,'Name too short'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  password: z.string().min(8,'Min 8 chars').regex(/[A-Z]/,'Need uppercase').regex(/[0-9]/,'Need a number').regex(/[^A-Za-z0-9]/,'Need special char'),
  confirmPassword: z.string(),
  state: z.string().min(1,'Select your state'),
  city: z.string().min(1,'Select your city'),
  address: z.string().min(5,'Enter your address'),
  termsAccepted: z.literal(true,{errorMap:()=>({message:'You must accept the terms'})}),
  serviceCategory: z.string().optional(),
  customCategory: z.string().optional(),
  hasPhysicalShop: z.boolean().optional(),
  shopAddress: z.string().optional(),
}).refine(d=>d.password===d.confirmPassword,{message:"Passwords don't match",path:['confirmPassword']});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = (searchParams.get('role') as 'USER'|'WORKER') || 'USER';

  const [showPw, setShowPw]           = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch]   = useState('');
  const [showStateDD, setShowStateDD] = useState(false);
  const [showCityDD, setShowCityDD]   = useState(false);

  const { register, handleSubmit, watch, setValue, formState:{errors,isSubmitting} } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole, hasPhysicalShop: false },
  });

  const role     = watch('role');
  const category = watch('serviceCategory');
  const hasShop  = watch('hasPhysicalShop');
  const pw       = watch('password') || '';
  const state    = watch('state')    || '';
  const city     = watch('city')     || '';
  const strength = getStrength(pw);

  const filteredStates = useMemo(()=>ALL_STATES.filter(s=>s.toLowerCase().includes(stateSearch.toLowerCase())),[stateSearch]);
  const citiesForState = useMemo(()=>state?(INDIA_DATA[state]||[]):[], [state]);
  const filteredCities = useMemo(()=>citiesForState.filter(c=>c.toLowerCase().includes(citySearch.toLowerCase())),[citiesForState,citySearch]);

  async function onSubmit(data: FormData) {
    try {
      const res = await authApi.register({ ...data, phone: data.phone||undefined });
      // Navigate to verify page — pass accountId + devOtp via state (not visible in URL)
      navigate('/verify-email', {
        state: {
          accountId: res.data.accountId,
          devOtp: res.data.devOtp || null,
          email: data.email,
        }
      });
      toast.success('Account created! Please verify your email.');
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.message || 'Registration failed');
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-start justify-center p-6 py-12">
      <div className="w-full max-w-xl">
        <Link to="/" className="flex items-center gap-2 mb-8 text-gray-400 hover:text-white transition-colors text-sm">
          ← Back to home
        </Link>

        <motion.div className="glass-strong rounded-3xl p-8"
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
          <h1 className="text-3xl font-bold mb-1">Create Account</h1>
          <p className="text-gray-400 mb-8">Join Rapid Repair today</p>

          {/* Role toggle */}
          <div className="flex gap-3 mb-8 p-1 glass rounded-xl">
            {(['USER','WORKER'] as const).map(r=>(
              <button key={r} type="button" onClick={()=>setValue('role',r)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm transition-all
                  ${role===r?'bg-brand-600 text-white shadow-lg shadow-brand-600/30':'text-gray-400 hover:text-white'}`}>
                {r==='USER'?<Home size={16}/>:<Wrench size={16}/>}
                {r==='USER'?'Customer':'Worker'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
              <input {...register('fullName')} placeholder="Enter your full name" className="input-field"/>
              {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input {...register('email')} type="email" placeholder="you@example.com" className="input-field"/>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Phone <span className="text-gray-500">(optional)</span></label>
              <input {...register('phone')} type="tel" placeholder="+91 98765 43210" className="input-field"/>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <input {...register('password')} type={showPw?'text':'password'} placeholder="Create a strong password" className="input-field pr-20"/>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button type="button" onClick={()=>{const p=generatePassword();setValue('password',p);setValue('confirmPassword',p);setShowPw(true);toast.success('Strong password generated — save it!',{duration:5000});}} title="Generate password" className="p-1.5 text-gray-500 hover:text-brand-400"><RefreshCw size={15}/></button>
                  <button type="button" onClick={()=>setShowPw(!showPw)} className="p-1.5 text-gray-500 hover:text-gray-300">{showPw?<EyeOff size={16}/>:<Eye size={16}/>}</button>
                </div>
              </div>
              {pw.length>0&&(
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">{[1,2,3,4,5].map(i=><div key={i} className={`h-1 flex-1 rounded-full transition-all ${i<=strength.score?strength.color:'bg-gray-700'}`}/>)}</div>
                  {strength.label&&<p className={`text-xs font-medium ${strength.score<=2?'text-red-400':strength.score===3?'text-yellow-400':'text-green-400'}`}>{strength.label}</p>}
                </div>
              )}
              {errors.password?<p className="text-red-400 text-xs mt-1">{errors.password.message}</p>:pw.length>0&&strength.score<4?<p className="text-gray-500 text-xs mt-1">Tip: Mix uppercase, numbers & symbols — e.g. <span className="text-brand-400">Home@2026!</span></p>:null}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
              <div className="relative">
                <input {...register('confirmPassword')} type={showConfirm?'text':'password'} placeholder="Re-enter your password" className="input-field pr-12"/>
                <button type="button" onClick={()=>setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showConfirm?<EyeOff size={16}/>:<Eye size={16}/>}</button>
              </div>
              {errors.confirmPassword&&<p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            {/* State */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2">State</label>
              <input value={state||stateSearch} onChange={e=>{setStateSearch(e.target.value);setShowStateDD(true);setValue('state','');setValue('city','');setCitySearch('');}} onFocus={()=>setShowStateDD(true)} onBlur={()=>setTimeout(()=>setShowStateDD(false),200)} placeholder="Search and select your state..." className="input-field" autoComplete="off"/>
              <AnimatePresence>
                {showStateDD&&filteredStates.length>0&&(
                  <motion.ul initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="absolute z-50 left-0 right-0 top-full mt-1 glass-strong rounded-xl border border-border max-h-44 overflow-y-auto shadow-xl">
                    {filteredStates.map(s=><li key={s}><button type="button" onMouseDown={()=>{setValue('state',s);setStateSearch(s);setShowStateDD(false);setValue('city','');setCitySearch('');}} className="w-full text-left px-4 py-2.5 text-sm hover:bg-brand-600/20 hover:text-white text-gray-300 transition-colors">{s}</button></li>)}
                  </motion.ul>
                )}
              </AnimatePresence>
              {errors.state&&<p className="text-red-400 text-xs mt-1">{errors.state.message}</p>}
            </div>

            {/* City */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2">City</label>
              <input value={city||citySearch} onChange={e=>{setCitySearch(e.target.value);setShowCityDD(true);setValue('city','');}} onFocus={()=>setShowCityDD(true)} onBlur={()=>setTimeout(()=>setShowCityDD(false),200)} placeholder={state?`Search city in ${state}...`:'Select state first'} disabled={!state} className="input-field disabled:opacity-50" autoComplete="off"/>
              <AnimatePresence>
                {showCityDD&&filteredCities.length>0&&(
                  <motion.ul initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="absolute z-50 left-0 right-0 top-full mt-1 glass-strong rounded-xl border border-border max-h-44 overflow-y-auto shadow-xl">
                    {filteredCities.map(c=><li key={c}><button type="button" onMouseDown={()=>{setValue('city',c);setCitySearch(c);setShowCityDD(false);}} className="w-full text-left px-4 py-2.5 text-sm hover:bg-brand-600/20 hover:text-white text-gray-300 transition-colors">{c}</button></li>)}
                  </motion.ul>
                )}
              </AnimatePresence>
              {errors.city&&<p className="text-red-400 text-xs mt-1">{errors.city.message}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Address</label>
              <input {...register('address')} placeholder="House No., Street, Area..." className="input-field"/>
              {errors.address&&<p className="text-red-400 text-xs mt-1">{errors.address.message}</p>}
            </div>

            {/* Worker fields */}
            <AnimatePresence>
              {role==='WORKER'&&(
                <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="space-y-5 pt-2 border-t border-border overflow-hidden">
                  <p className="text-brand-400 font-semibold pt-2">Worker Details</p>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Service Category</label>
                    <select {...register('serviceCategory')} className="input-field">
                      <option value="">Select a category...</option>
                      {SERVICE_CATEGORIES.map(c=><option key={c} value={c}>{c.replace(/_/g,' ')}</option>)}
                    </select>
                  </div>
                  {category==='OTHER'&&(
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Describe Your Service</label>
                      <input {...register('customCategory')} placeholder="e.g. Water Heater Specialist" className="input-field"/>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">Do you have a physical shop?</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[{v:true,icon:'🏪',label:'Yes, I have a shop',sub:'Fixed location'},{v:false,icon:'🚘',label:'No, I visit customers',sub:'I travel to jobs'}].map(opt=>(
                        <button key={String(opt.v)} type="button" onClick={()=>setValue('hasPhysicalShop',opt.v)}
                          className={`flex flex-col items-center gap-1 py-4 rounded-xl text-sm font-medium transition-all text-center border ${hasShop===opt.v?'bg-brand-600/30 border-brand-500 text-white':'glass border-border text-gray-400 hover:text-white hover:border-brand-500/40'}`}>
                          <span className="text-2xl">{opt.icon}</span>
                          <span className="font-semibold">{opt.label}</span>
                          <span className="text-xs text-gray-500">{opt.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {hasShop&&(
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Shop Address</label>
                      <input {...register('shopAddress')} placeholder="Shop address..." className="input-field"/>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Terms */}
            <div>
              <div className="flex items-start gap-3">
                <input {...register('termsAccepted')} type="checkbox" id="terms" className="mt-1 w-4 h-4 accent-brand-500 cursor-pointer shrink-0"/>
                <label htmlFor="terms" className="text-sm text-gray-400 cursor-pointer leading-relaxed">
                  I have read and agree to the{' '}
                  <Link to="/terms" target="_blank" className="text-brand-400 hover:underline font-medium inline-flex items-center gap-1"><ShieldCheck size={13}/>Terms of Service</Link>
                  {' '}and{' '}
                  <span className="text-brand-400">Privacy Policy</span>
                </label>
              </div>
              {errors.termsAccepted&&<p className="text-red-400 text-xs mt-1">{errors.termsAccepted.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full text-base py-4">
              {isSubmitting?'Creating account...':'Create Account'}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:underline font-medium">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
