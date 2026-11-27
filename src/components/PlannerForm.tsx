import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  MapPin, Calendar, Wallet, Compass, Search, 
  Sparkles, ShieldAlert, Mountain, Landmark, Utensils, 
  Palmtree, ShoppingBag, Leaf, Theater, Plane
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';

interface PlannerFormProps {
  onGenerate: (data: {
    destination: string;
    budget: string;
    interests: string[];
    durationDays: number;
    travelDate: string;
    origin: string;
  }) => void;
  loading: boolean;
}

const INTEREST_OPTIONS = [
  { id: 'adventure', label: 'Adventure', icon: Mountain, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'historical', label: 'Historical Sites', icon: Landmark, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'foodie', label: 'Foodie / Culinary', icon: Utensils, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'relaxation', label: 'Relaxation', icon: Palmtree, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'nature', label: 'Nature & Parks', icon: Leaf, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
  { id: 'culture', label: 'Art & Culture', icon: Theater, color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
];

const POPULAR_DESTINATIONS = [
  'Tokyo, Japan', 'Paris, France', 'Rome, Italy', 'Bali, Indonesia', 
  'New York City, USA', 'Reykjavik, Iceland', 'Cape Town, South Africa'
];

export default function PlannerForm({ onGenerate, loading }: PlannerFormProps) {
  const [destination, setDestination] = useState('');
  const [origin, setOrigin] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [budget, setBudget] = useState('mid-range');
  const [durationDays, setDurationDays] = useState(3);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [validationError, setValidationError] = useState('');

  const handleInterestToggle = (id: string) => {
    setSelectedInterests(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setValidationError('Destination name is required.');
      return;
    }
    if (!origin.trim()) {
      setValidationError('Please provide your place of origin.');
      return;
    }
    if (!travelDate) {
      setValidationError('Please select your date of traveling.');
      return;
    }
    if (selectedInterests.length === 0) {
      setValidationError('Please select at least one interest to personalize your itinerary.');
      return;
    }
    setValidationError('');
    onGenerate({
      destination: destination.trim(),
      budget,
      interests: selectedInterests,
      durationDays,
      travelDate,
      origin: origin.trim()
    });
  };

  return (
    <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="relative shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]" id="planner-tilt-wrapper">
    <form onSubmit={handleSubmit} className="space-y-8 bg-white/90 backdrop-blur-md p-8 rounded-[2rem] border border-stone-200/80 relative" id="planner-form">
      {/* Decorative top gradient border line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 via-orange-600 to-transparent rounded-t-[2rem]" />

      {/* Validation Error Alert */}
      {validationError && (
        <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-orange-700 text-xs flex items-center gap-3" id="form-validation-error">
          <ShieldAlert className="w-5 h-5 shrink-0 text-orange-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Row 1: Destination & Duration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Destination Field */}
        <div className="relative">
          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-2 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-stone-400" />
            Where are you traveling to?
          </label>
          <div className="relative">
            <input
              id="form-destination-input"
              type="text"
              required
              placeholder="e.g. Kyoto, Japan or Amalfi Coast"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-stone-50 text-stone-900 placeholder:text-stone-400 rounded-xl border border-stone-200 focus:outline-none focus:border-orange-500 transition-all font-medium text-sm"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          </div>
          {/* Popular Suggestions */}
          <div className="flex flex-wrap gap-2 mt-3" id="destination-suggestions">
            <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider self-center">Suggestions:</span>
            {POPULAR_DESTINATIONS.slice(0, 4).map((dest) => (
              <button
                key={dest}
                type="button"
                onClick={() => setDestination(dest)}
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-stone-50 text-stone-600 hover:text-orange-600 border border-stone-200 hover:border-orange-500/30 transition-all cursor-pointer"
              >
                {dest.split(',')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Duration Slider */}
        <div>
          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-2 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-stone-400" />
            Trip Duration
          </label>
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/60 flex flex-col justify-center min-h-[96px]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-stone-500 font-medium">Days count</span>
              <span className="text-lg font-serif italic text-stone-800">
                {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
              </span>
            </div>
            <input
              id="form-duration-slider"
              type="range"
              min="1"
              max="7"
              value={durationDays}
              onChange={(e) => setDurationDays(parseInt(e.target.value))}
              className="w-full accent-orange-500 h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-semibold mt-2">
              <span>1 Day</span>
              <span>3 Days</span>
              <span>5 Days</span>
              <span>7 Days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row: Starting Origin & Travel Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Origin Field */}
        <div className="relative">
          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-2 flex items-center gap-1.5">
            <Plane className="w-4 h-4 text-stone-400 animate-pulse" />
            Starting Location (Origin)
          </label>
          <div className="relative">
            <input
              id="form-origin-input"
              type="text"
              required
              placeholder="e.g. New York, USA"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-stone-50 text-stone-900 placeholder:text-stone-400 rounded-xl border border-stone-200 focus:outline-none focus:border-orange-500 transition-all font-medium text-sm"
            />
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          </div>
        </div>

        {/* Travel Date Field */}
        <div>
          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-2 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-stone-400" />
            Date of Traveling
          </label>
          <input
            id="form-travel-date-input"
            type="date"
            required
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="w-full px-4 py-3 bg-stone-50 text-stone-900 rounded-xl border border-stone-200 focus:outline-none focus:border-orange-500 transition-all font-medium text-sm"
          />
        </div>
      </div>

      {/* Row 2: Budget selection */}
      <div>
        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-3 flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-stone-400" />
          Budget Profile
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="budget-options">
          {[
            { id: 'backpacker', level: '$', label: 'Backpacker', desc: 'Hostels, local transport, street food, free/cheap sights' },
            { id: 'mid-range', level: '$$', label: 'Mid-Range', desc: 'Boutique hotels, mid-tier dining, taxis, premium entry passes' },
            { id: 'luxury', level: '$$$', label: 'Luxury', desc: 'High-end 5★ stays, fine dining, private drivers, exclusive experiences' }
          ].map((option) => (
            <button
              id={`budget-${option.id}`}
              key={option.id}
              type="button"
              onClick={() => setBudget(option.id)}
              className={`p-5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                budget === option.id
                  ? 'bg-orange-50/60 border-orange-500'
                  : 'bg-stone-50/50 border-stone-200/60 hover:border-stone-300'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={`text-xs font-bold uppercase tracking-wider ${budget === option.id ? 'text-orange-600' : 'text-stone-700'}`}>
                  {option.label}
                </span>
                <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${budget === option.id ? 'bg-orange-100 text-orange-600' : 'bg-stone-100 text-stone-400'}`}>
                  {option.level}
                </span>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed mt-2 font-light">
                {option.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Row 3: Personal Interests Multi-select */}
      <div>
        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-3 flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-stone-400" />
          What are you interested in exploring? (Select multiple)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" id="interests-options">
          {INTEREST_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedInterests.includes(option.id);
            return (
              <button
                id={`interest-${option.id}`}
                key={option.id}
                type="button"
                onClick={() => handleInterestToggle(option.id)}
                className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50 scale-[1.02]'
                    : 'bg-stone-50/50 border-stone-200/60 hover:border-stone-300'
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-orange-100 text-orange-600' : 'bg-stone-100 text-stone-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-xs font-semibold ${isSelected ? 'text-orange-600' : 'text-stone-600'}`}>
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          id="planner-submit-btn"
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold uppercase tracking-widest text-xs rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Architecting your WanderPlan...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Travel Plan</span>
            </>
          )}
        </button>
      </div>
    </form>
    </Tilt>
  );
}
