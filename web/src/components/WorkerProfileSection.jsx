import React, { useState } from 'react';
import { User, Phone, Mail, MapPin, Briefcase, Award, CheckCircle2, Camera, Upload, Edit3, Save, Sparkles, ShieldCheck, Trash2 } from 'lucide-react';
import { getInitials, isHoneyAccount } from '../utils/syncHub';

export const WorkerProfileSection = ({
  profileData,
  onSaveProfile,
  saveSuccess
}) => {
  const [formData, setFormData] = useState({
    fullName: profileData?.fullName || 'Worker Specialist',
    email: profileData?.email || 'worker@rapidrepair.in',
    phone: profileData?.phone || '+91 98765 43210',
    avatar: profileData?.avatar || (isHoneyAccount(profileData?.email) ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80' : ''),
    serviceCategory: profileData?.serviceCategory || 'Electrical Specialist (Mains, Switches, Circuits)',
    workshopAddress: profileData?.workshopAddress || 'Ahmedabad Central Pro Hub, Gujarat',
    yearsExperience: profileData?.yearsExperience || '3',
    bio: profileData?.bio || 'Certified specialist with extensive experience in emergency home breakdown and repair responses.',
    licenseNumber: profileData?.licenseNumber || 'GJ-ELEC-2026-9981'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(formData);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header Banner */}
      <div className="crimson-glass-card p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-zinc-800">
        <div className="flex items-center gap-4">
          <div className="relative">
            {formData.avatar ? (
              <img
                src={formData.avatar}
                alt={formData.fullName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-crimson shadow-crimson-glow"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-crimson to-zinc-900 border-2 border-crimson shadow-crimson-glow flex items-center justify-center font-header font-black text-2xl text-white">
                {getInitials(formData.fullName || 'Worker')}
              </div>
            )}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-charcoal rounded-full"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-header font-black text-xl text-white tracking-tight">{formData.fullName}</h2>
              <span className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified Pro
              </span>
            </div>
            <p className="text-xs text-crimson-light font-bold mt-0.5">{formData.serviceCategory}</p>
            <p className="text-[11px] text-zinc-400 font-mono mt-0.5">{formData.email} • {formData.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="bg-crimson hover:bg-crimson-dark text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-crimson-glow cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Upload Photo</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          {formData.avatar && (
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, avatar: '' }))}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition flex items-center gap-1.5"
              title="Remove photo and use initials avatar"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" /> Use Initials
            </button>
          )}
        </div>
      </div>
              <Upload className="w-4 h-4 text-crimson-light" />
              <span className="text-xs font-bold">Upload Local Photo from Device</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSubmit} className="crimson-glass-card p-6 md:p-8 rounded-3xl flex flex-col gap-6">
        
        <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
          <div>
            <h3 className="font-header font-bold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-crimson-light" /> Edit Technician Credentials & Information
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">Keep your contact coordinates and profile details updated for dispatch matching</p>
          </div>
          <span className="text-[10px] font-mono text-zinc-500 bg-black/50 px-2.5 py-1 rounded-full border border-zinc-850">
            License: {formData.licenseNumber}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-crimson-light" /> Full Name / Display Name <span className="text-crimson-light">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Honey Singh"
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-medium"
            />
            <p className="text-[10px] text-zinc-500">Displayed to customers on dispatch radar and invoices.</p>
          </div>

          {/* Primary Trade Specialty */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-crimson-light" /> Primary Trade Specialty <span className="text-crimson-light">*</span>
            </label>
            <select
              name="serviceCategory"
              value={formData.serviceCategory}
              onChange={handleChange}
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-medium cursor-pointer"
            >
              <option value="Electrical Specialist (Mains, Switches, Circuits)">Electrical Specialist (Mains, Switches, Circuits)</option>
              <option value="AC Repair & Cooling Unit Maintenance">AC Repair & Cooling Unit Maintenance</option>
              <option value="Plumbing & Pipe Rupture Inspection">Plumbing & Pipe Rupture Inspection</option>
              <option value="Deep Cleaning & Sanitization Service">Deep Cleaning & Sanitization Service</option>
              <option value="Sofa & Upholstery Steam Cleaning">Sofa & Upholstery Steam Cleaning</option>
              <option value="Gardening & Landscaping">Gardening & Landscaping</option>
              <option value="Carpentry & Woodwork Restoration">Carpentry & Woodwork Restoration</option>
              <option value="Appliance Short-Circuit Diagnostics">Appliance Short-Circuit Diagnostics</option>
            </select>
            <p className="text-[10px] text-zinc-500">Your primary trade tier for high-precision dispatch matching.</p>
          </div>

          {/* Phone / Mobile */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> Mobile Contact Number <span className="text-crimson-light">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-mono font-medium"
            />
            <p className="text-[10px] text-zinc-500">Used for customer turn-by-turn dispatch calls.</p>
          </div>

          {/* Email Address */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" /> Email Address <span className="text-crimson-light">*</span>
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="worker@rapidrepair.in"
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-mono font-medium"
            />
            <p className="text-[10px] text-zinc-500">Official email for digital invoices and payout receipts.</p>
          </div>

          {/* Workshop / Base Address */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-crimson-light" /> Operating Base / Workshop Address
            </label>
            <input
              type="text"
              name="workshopAddress"
              value={formData.workshopAddress}
              onChange={handleChange}
              placeholder="Shop #12, Rapid Pro Hub, Ring Road"
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-medium"
            />
            <p className="text-[10px] text-zinc-500">Center point for your radar coverage calculations.</p>
          </div>

          {/* Years of Experience */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" /> Years of Field Experience
            </label>
            <input
              type="number"
              name="yearsExperience"
              min={1}
              max={40}
              value={formData.yearsExperience}
              onChange={handleChange}
              placeholder="6"
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner font-mono font-medium"
            />
            <p className="text-[10px] text-zinc-500">Boosts your trust score and algorithm matching weight.</p>
          </div>

          {/* Bio / Tagline */}
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-purple-400" /> Professional Bio & Customer Introduction
            </label>
            <textarea
              rows={3}
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Describe your specialties, tools, and commitment to fast service..."
              className="bg-black/50 border border-zinc-800 rounded-xl p-3 text-white focus:outline-none focus:border-crimson shadow-inner resize-none font-medium text-xs leading-relaxed"
            />
          </div>

        </div>

        {/* Save Bar & Confirmation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-zinc-900">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Profile information is encrypted & verified with Rapid Repair Compliance.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-bounce">
                <CheckCircle2 className="w-4 h-4" /> Profile Updated Successfully!
              </span>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto bg-crimson hover:bg-crimson-light text-white font-bold text-xs px-8 py-3.5 rounded-xl shadow-crimson-glow hover:scale-105 active:scale-95 transition flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Profile Changes
            </button>
          </div>
        </div>

      </form>

    </div>
  );
};
