import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Compass, LogOut, Sparkles, User, LogIn, ArrowRight, 
  MapPin, Globe, Plane, Milestone, Heart, AlertCircle, RefreshCw 
} from 'lucide-react';

import { User as UserType, Itinerary } from './types.js';
import LoginSignup from './components/LoginSignup.js';
import PlannerForm from './components/PlannerForm.js';
import WeatherWidget from './components/WeatherWidget.js';
import InteractiveMap from './components/InteractiveMap.js';
import ItineraryViewer from './components/ItineraryViewer.js';
import ChatBot from './components/ChatBot.js';
import SavedTrips from './components/SavedTrips.js';

export default function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [activeItinerary, setActiveItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savedListVersion, setSavedListVersion] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLoginSuccess = (loggedInUser: UserType) => {
    setUser(loggedInUser);
    setIsGuest(false);
    setErrorMessage('');
  };

  const handleContinueAsGuest = () => {
    setIsGuest(true);
    setUser(null);
    setErrorMessage('');
  };

  const handleLogout = () => {
    setUser(null);
    setIsGuest(false);
    setActiveItinerary(null);
    setErrorMessage('');
  };

  const handleGenerateItinerary = async (formData: {
    destination: string;
    budget: string;
    interests: string[];
    durationDays: number;
    travelDate: string;
    origin: string;
  }) => {
    setLoading(true);
    setErrorMessage('');
    setActiveItinerary(null);
    setIsSaved(false);

    try {
      const response = await fetch('/api/itinerary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate itinerary. Please try again.');
      }

      setActiveItinerary(data);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItinerary = async () => {
    if (isGuest) {
      alert('Please Register or Sign In to save itineraries securely to your dashboard!');
      return;
    }
    if (!user || !activeItinerary) return;

    setIsSaving(true);
    try {
      const response = await fetch('/api/itinerary/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          itinerary: activeItinerary,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save itinerary');
      }

      setIsSaved(true);
      setSavedListVersion(prev => prev + 1); // Trigger SavedTrips to reload
    } catch (err: any) {
      alert(`Error saving itinerary: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectTrip = (itinerary: Itinerary) => {
    setActiveItinerary(itinerary);
    setIsSaved(true);
    setErrorMessage('');
    // Scroll smoothly to itinerary viewing area
    document.getElementById('viewing-stage')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteTripFromDashboard = (id: string) => {
    if (activeItinerary?.id === id) {
      setIsSaved(false);
    }
  };

  // 1. Unauthenticated State (Not logged in and not guest)
  if (!user && !isGuest) {
    return (
      <div className="min-h-screen py-12 flex flex-col justify-center relative overflow-hidden" id="auth-screen">
        <div className="fixed inset-0 z-[-1]">
           <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2940&auto=format&fit=crop" alt="scenic mountains" className="w-full h-full object-cover scale-105 animate-pulse-slow" style={{ animationDuration: '30s' }} />
           <div className="absolute inset-0 bg-white/40 backdrop-blur-md"></div>
        </div>
        <LoginSignup 
          onLoginSuccess={handleLoginSuccess}
          onContinueAsGuest={handleContinueAsGuest}
        />
      </div>
    );
  }

  // 2. Main Authenticated / Guest Dashboard State
  return (
    <div className="min-h-screen pb-16 flex flex-col text-stone-900 relative" id="dashboard-root">
      {/* Background Image */}
      <div className="fixed inset-0 z-[-1]">
         <img src="https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=2668&auto=format&fit=crop" alt="scenic beach" className="w-full h-full object-cover scale-105 animate-pulse-slow" style={{ animationDuration: '30s' }} />
         <div className="absolute inset-0 bg-white/60 backdrop-blur-[8px]"></div>
      </div>

      {/* Navbar Header */}
      <header className="bg-white/70 backdrop-blur-xl border-b border-white/50 sticky top-0 z-40 px-8 py-5 flex items-center justify-between shadow-[0_8px_30px_rgb(0,0,0,0.04)]" id="app-navbar">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-600 border border-orange-500/20">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl font-serif italic text-stone-900 leading-none">
              WanderPlan AI
            </h1>
            <p className="text-[9px] text-stone-400 font-bold uppercase tracking-[0.2em] mt-1">
              AI Travel Architect
            </p>
          </div>
        </div>

        {/* User profile actions */}
        <div className="flex items-center gap-5" id="nav-actions">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-bold text-stone-800">
                  {user.username}
                </span>
                <span className="text-[9px] text-orange-600 font-bold uppercase tracking-[0.15em] flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" />
                  Cloud Account
                </span>
              </div>
              <div className="p-2.5 bg-stone-50 rounded-xl text-stone-600 border border-stone-200/60">
                <User className="w-4 h-4" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-stone-600 uppercase tracking-wider bg-stone-100 border border-stone-200/60 px-3.5 py-1.5 rounded-lg font-light">
                Guest Mode
              </span>
            </div>
          )}

          <button
            id="signout-btn"
            onClick={handleLogout}
            className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-50 bg-white shadow-sm transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline text-[10px]">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 w-full" id="main-content-grid">
        
        {/* Left Column (Planner Controls, Profile Trips) - span 5 */}
        <div className="lg:col-span-5 space-y-8 flex flex-col" id="left-column">
          {/* Trip configuration form */}
          <PlannerForm 
            onGenerate={handleGenerateItinerary} 
            loading={loading}
          />

          {/* User's Stored Journeys (only if logged in) */}
          {user && (
            <SavedTrips
              user={user}
              activeItineraryId={activeItinerary?.id || null}
              onSelectTrip={handleSelectTrip}
              onDeleteTrip={handleDeleteTripFromDashboard}
              savedListVersion={savedListVersion}
            />
          )}

          {/* Guest Mode friendly reminder to sign up */}
          {isGuest && (
            <div className="p-6 rounded-[2rem] bg-white border border-stone-200/80 flex flex-col items-center text-center shadow-md" id="guest-mode-reminder">
              <Milestone className="w-8 h-8 text-orange-500 mb-3" />
              <h4 className="text-sm font-serif italic text-stone-900">Enjoying WanderPlan AI?</h4>
              <p className="text-xs text-stone-600 mt-1.5 max-w-sm leading-relaxed font-light">
                Create a free account to persist, modify, and manage your custom itineraries from any device.
              </p>
              <button
                id="guest-signup-cta"
                onClick={handleLogout}
                className="mt-5 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                Sign Up / Register Now
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column (Dynamic Showcase, Route Maps, Schedules, Weather) - span 7 */}
        <div className="lg:col-span-7 space-y-8" id="right-column">
          
          {/* Main Showcase Panel State router */}
          {loading ? (
            <div className="bg-white rounded-[2rem] border border-stone-200/80 p-12 text-center flex flex-col items-center justify-center min-h-[450px] shadow-md" id="planner-loading-stage">
              <div className="relative mb-6">
                <span className="absolute inset-0 rounded-full bg-orange-500/10 animate-ping scale-150" />
                <div className="p-4 bg-orange-500/10 text-orange-600 rounded-[2rem] relative border border-orange-500/20">
                  <Compass className="w-10 h-10 animate-spin-slow" />
                </div>
              </div>
              <h3 className="text-lg font-serif italic text-stone-900">
                Architecting Your Journey
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mt-2.5 leading-relaxed font-light">
                Our AI Travel Architect is curating stays, predicting climate conditions, mapping routes, and crafting personalized culinary guides...
              </p>
              
              {/* Fake status steps for visual feedback */}
              <div className="flex items-center gap-2 mt-8 text-[9px] font-mono font-bold text-stone-400 uppercase tracking-[0.15em]" id="loading-status-tickers">
                <span className="text-orange-600 animate-pulse">PLANNING STAYS</span>
                <span>•</span>
                <span>PLOTTING COORDINATES</span>
                <span>•</span>
                <span>CURATING MEALS</span>
              </div>
            </div>
          ) : errorMessage ? (
            <div className="bg-white rounded-[2rem] border border-red-200 p-8 text-center shadow-md" id="planner-error-stage">
              <div className="inline-flex p-3 bg-red-50 text-red-600 border border-red-100 rounded-xl mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-base font-serif italic text-stone-900">
                Generation Encountered an Error
              </h3>
              <p className="text-xs text-red-600 mt-2 max-w-md mx-auto leading-relaxed font-light">
                {errorMessage}
              </p>
              <div className="mt-6 p-5 bg-stone-50 rounded-xl border border-stone-200/50 max-w-md mx-auto text-[11px] text-stone-500 text-left space-y-2 leading-relaxed font-light">
                <p className="font-bold text-stone-800 uppercase tracking-wider text-[10px]">Troubleshooting checklist:</p>
                <ol className="list-decimal list-inside pl-1 space-y-1">
                  <li>Verify your <strong>GEMINI_API_KEY</strong> in Settings &gt; Secrets</li>
                  <li>Ensure your internet connection is stable</li>
                  <li>Try selecting a simpler destination</li>
                </ol>
              </div>
            </div>
          ) : activeItinerary ? (
            <div className="space-y-8 animate-fade-in" id="viewing-stage">
              {/* Interactive SVG route maps */}
              <InteractiveMap itinerary={activeItinerary} />

              {/* Climate and Packing forecast indicator */}
              <WeatherWidget 
                weather={activeItinerary.weather} 
                destination={activeItinerary.destination} 
                travelDate={activeItinerary.travelDate}
                origin={activeItinerary.origin}
                distance={activeItinerary.distance}
              />

              {/* Complete day schedule view (schedules, stays comparison) */}
              <ItineraryViewer 
                itinerary={activeItinerary}
                onSave={handleSaveItinerary}
                isSaving={isSaving}
                isSaved={isSaved}
                isGuest={isGuest}
              />

              {/* Unified WanderBot Chat Companion */}
              <div id="itinerary-chatbot">
                <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-orange-500" />
                  WanderBot Travel Assistant Chat
                </h3>
                <ChatBot itinerary={activeItinerary} />
              </div>
            </div>
          ) : (
            /* Empty/Placeholder Showcase Board */
            <div className="bg-white rounded-[2rem] border border-stone-200/80 p-12 text-center flex flex-col items-center justify-center min-h-[500px] shadow-md" id="planner-placeholder-stage">
              <div className="p-5 bg-orange-50 rounded-full text-orange-500 mb-6 border border-orange-100">
                <Globe className="w-10 h-10 text-orange-500" />
              </div>
              <h3 className="text-xl font-serif italic text-stone-900">
                Start Architecting Your Journey
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mt-3 leading-relaxed font-light">
                Enter your dream destination, define your budget profile, and pick your interests. Our AI Travel Architect will curate a full visual itinerary.
              </p>

              {/* Beautiful micro cards representing highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-lg mt-10" id="placeholder-features">
                {[
                  { title: 'Curated Stays', desc: 'Hotel fits with real search links' },
                  { title: 'Vector Routing', desc: 'Clickable interactive map plots' },
                  { title: 'WanderBot companion', desc: 'Contextual packing & dining chat' }
                ].map((feat, idx) => (
                  <div key={idx} className="p-4 bg-stone-50 rounded-xl border border-stone-200/60 text-left">
                    <h4 className="text-xs font-semibold text-stone-800">{feat.title}</h4>
                    <p className="text-[10px] text-stone-500 mt-1.5 leading-relaxed font-light">{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
