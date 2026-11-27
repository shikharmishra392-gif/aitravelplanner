import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Compass, Hotel, Utensils, Star, ExternalLink, Calendar, 
  MapPin, Heart, Clock, DollarSign, Bookmark, ArrowRight, ClipboardList, Sparkles
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';
import { Itinerary, DayPlan, Stay, Activity, Dining } from '../types.js';

interface ItineraryViewerProps {
  itinerary: Itinerary;
  onSave: () => void;
  isSaving: boolean;
  isSaved: boolean;
  isGuest: boolean;
}

export default function ItineraryViewer({ itinerary, onSave, isSaving, isSaved, isGuest }: ItineraryViewerProps) {
  const [activeDay, setActiveDay] = useState<number>(1);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'adventure': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'historical': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'foodie': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'relaxation': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'shopping': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'nature': return 'bg-orange-50 text-orange-600 border-orange-200';
      default: return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const selectedDayPlan = itinerary.days.find(d => d.dayNumber === activeDay) || itinerary.days[0];

  return (
    <div className="space-y-8" id="itinerary-viewer">
      {/* Overview Card */}
      <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
      <div className="bg-white/90 backdrop-blur-md rounded-[2rem] border border-stone-200/80 p-8 relative overflow-hidden" id="itinerary-overview">
        <div className="absolute top-0 right-0 w-36 h-36 bg-orange-500/5 rounded-full blur-3xl -mr-6 -mt-6 pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-6">
          <div>
            <span className="text-[9px] font-bold text-orange-600 uppercase tracking-[0.25em] px-3 py-1 bg-orange-50 border border-orange-200 rounded-full inline-block">
              {itinerary.budget} profile • {itinerary.durationDays} Days Plan
            </span>
            <h2 className="text-3xl font-serif italic text-stone-900 mt-3">
              Journey to {itinerary.destination}
            </h2>
          </div>

          {/* Save Button */}
          <button
            id="save-itinerary-btn"
            onClick={onSave}
            disabled={isSaving || isSaved}
            className={`px-5 py-3 rounded-xl font-bold uppercase tracking-widest text-[11px] flex items-center gap-2 transition-all cursor-pointer shadow-md ${
              isSaved
                ? 'bg-orange-50 text-orange-600 border border-orange-200'
                : 'bg-orange-500 hover:bg-orange-600 text-white'
            } disabled:cursor-not-allowed`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-orange-600 text-orange-600' : ''}`} />
            <span>
              {isSaving ? 'Saving...' : isSaved ? 'Saved to Dashboard' : isGuest ? 'Sign in to Save Plan' : 'Save Itinerary'}
            </span>
          </button>
        </div>

        <p className="text-stone-600 text-sm leading-relaxed max-w-3xl font-light">
          {itinerary.summary}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-6 pt-6 border-t border-stone-200" id="itinerary-interests-list">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em] self-center mr-2">Interests:</span>
          {itinerary.interests.map((tag) => (
            <span 
              key={tag} 
              className="text-xs font-semibold px-3 py-1 rounded-lg bg-stone-50 border border-stone-200/60 text-stone-600 capitalize font-light"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      </Tilt>

      {/* Recommended Stays comparisons */}
      <div id="itinerary-stays-section">
        <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
          <Hotel className="w-4 h-4 text-orange-500" />
          Recommended Stays (Pre-Filtered Booking options)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {itinerary.stays.map((stay, idx) => (
            <Tilt key={stay.id || idx} tiltMaxAngleX={5} tiltMaxAngleY={5} scale={1.02} transitionSpeed={2000} className="shadow-md rounded-xl">
            <div 
              className="bg-white/90 backdrop-blur-md p-6 rounded-xl border border-stone-200/80 hover:border-orange-500/30 transition-all flex flex-col h-full justify-between"
              id={`stay-card-${idx}`}
            >
              <div>
                <div className="flex justify-between items-start gap-3 mb-3">
                  <h4 className="font-serif italic text-stone-900 text-base leading-tight">
                    {stay.name}
                  </h4>
                  <div className="flex items-center gap-0.5 shrink-0 bg-orange-50 border border-orange-200 text-orange-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                    <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                    {stay.rating}
                  </div>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed font-light">
                  {stay.description}
                </p>
              </div>

              <div className="pt-4 mt-6 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Est. Price</span>
                  <p className="text-xs font-bold text-stone-800">{stay.priceRange}</p>
                </div>
                <a
                  id={`book-stay-link-${idx}`}
                  href={stay.bookingUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="px-4 py-2 bg-stone-50 hover:bg-orange-500 text-stone-700 hover:text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-all cursor-pointer border border-stone-200 hover:border-orange-500"
                >
                  Book
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            </Tilt>
          ))}
        </div>
      </div>

      {/* Day by Day schedule planner */}
      <Tilt tiltMaxAngleX={1} tiltMaxAngleY={1} scale={1.005} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
      <div className="bg-white/90 backdrop-blur-md rounded-[2rem] border border-stone-200/80 p-8" id="itinerary-days-schedule">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-stone-200/60">
          <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-orange-500" />
            Detailed Daily Schedules
          </h3>

          {/* Quick day switcher dots */}
          <div className="flex gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200/40">
            {itinerary.days.map((day) => (
              <button
                id={`day-tab-btn-${day.dayNumber}`}
                key={day.dayNumber}
                onClick={() => setActiveDay(day.dayNumber)}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                  activeDay === day.dayNumber
                    ? 'bg-orange-500 text-white font-extrabold scale-110 shadow-sm'
                    : 'text-stone-500 hover:text-stone-950 hover:bg-stone-50'
                }`}
              >
                {day.dayNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Day View */}
        {selectedDayPlan && (
          <motion.div 
            key={activeDay}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
            id={`day-plan-details-${activeDay}`}
          >
            {/* Day Title & Route */}
            <div className="p-5 rounded-xl bg-stone-50 border border-stone-200/60">
              <h4 className="text-base font-serif italic text-stone-900">
                Day {selectedDayPlan.dayNumber}: {selectedDayPlan.title}
              </h4>
              <p className="text-xs text-stone-600 mt-1.5 flex items-start gap-1.5 font-light leading-relaxed">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>{selectedDayPlan.routeDescription}</span>
              </p>
            </div>

            {/* Activities and Dining Timeline list */}
            <div className="relative border-l border-stone-200 pl-6 ml-3 space-y-8" id="timeline-list">
              {/* Stays marker on first day */}
              {selectedDayPlan.dayNumber === 1 && (
                <div className="relative">
                  <span className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-orange-500 border-2 border-white" />
                  <div className="flex items-center gap-2 mb-1">
                    <Hotel className="w-3.5 h-3.5 text-orange-500" />
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">Base Check-In</span>
                  </div>
                  <p className="text-xs font-bold text-stone-800">{itinerary.stays[0]?.name || 'Your Accommodation Base'}</p>
                </div>
              )}

              {/* Interleave Activities and Dining */}
              {selectedDayPlan.activities.map((act, actIdx) => (
                <div key={`act-${actIdx}`} className="relative" id={`activity-row-${actIdx}`}>
                  {/* Timeline dot */}
                  <span className="absolute -left-[31px] top-1.5 w-2 h-2 rounded-full bg-orange-400 border border-white" />
                  
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-600 border border-stone-200/60 px-2 py-0.5 rounded flex items-center gap-1">
                      <Clock className="w-3 h-3 text-orange-500" />
                      {act.time}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 border rounded capitalize ${getCategoryColor(act.category)}`}>
                      {act.category}
                    </span>
                  </div>

                  <h5 className="text-sm font-semibold text-stone-900">
                    {act.name}
                  </h5>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1.5 font-light">
                    {act.description}
                  </p>

                  <div className="flex items-center gap-3 mt-3 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-500" />
                      {act.locationName}
                    </span>
                    <span className="w-1 h-1 bg-stone-200 rounded-full" />
                    <span className="flex items-center gap-0.5">
                      <DollarSign className="w-3 h-3 text-orange-500" />
                      {act.cost}
                    </span>
                  </div>
                </div>
              ))}

              {/* Dining recommendations */}
              {selectedDayPlan.dining.map((dine, dineIdx) => (
                <div key={`dine-${dineIdx}`} className="relative bg-stone-50 p-5 rounded-xl border border-stone-200/60" id={`dining-row-${dineIdx}`}>
                  {/* Timeline dot */}
                  <span className="absolute -left-[31px] top-5 w-2 h-2 rounded-full bg-stone-400 border border-white" />

                  <div className="flex justify-between items-start gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 px-2.5 py-0.5 bg-orange-50 border border-orange-200 rounded">
                      {dine.mealType} Vibe
                    </span>
                    <div className="flex items-center gap-0.5 bg-white border border-stone-200 text-stone-700 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                      <Star className="w-3 h-3 text-orange-500 fill-orange-500" />
                      {dine.rating}
                    </div>
                  </div>

                  <h5 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-orange-500" />
                    {dine.name}
                  </h5>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1.5 font-light">
                    {dine.description}
                  </p>

                  <div className="flex items-center gap-3 mt-3 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-500" />
                      {dine.locationName}
                    </span>
                    <span className="w-1 h-1 bg-stone-200 rounded-full" />
                    <span className="flex items-center gap-0.5">
                      <DollarSign className="w-3 h-3 text-orange-500" />
                      {dine.cost}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
      </Tilt>
    </div>
  );
}
