import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  History, Calendar, MapPin, Trash2, ArrowRight, 
  Sparkles, Compass, Search, FolderOpen 
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';
import { Itinerary, User } from '../types.js';

interface SavedTripsProps {
  user: User;
  activeItineraryId: string | null;
  onSelectTrip: (itinerary: Itinerary) => void;
  onDeleteTrip: (itineraryId: string) => void;
  savedListVersion: number; // Trigger reload when updated
}

export default function SavedTrips({ user, activeItineraryId, onSelectTrip, onDeleteTrip, savedListVersion }: SavedTripsProps) {
  const [trips, setTrips] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTrips = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/itineraries?userId=${user.id}`);
      if (!response.ok) {
        throw new Error('Failed to load your saved itineraries.');
      }
      const data = await response.json();
      // Sort newest first
      const sorted = data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setTrips(sorted);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, [user.id, savedListVersion]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Avoid triggering card selection
    if (!confirm('Are you sure you want to delete this saved itinerary?')) return;

    try {
      const response = await fetch(`/api/itineraries/${id}?userId=${user.id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete itinerary');
      }
      onDeleteTrip(id);
      loadTrips(); // Refresh
    } catch (err: any) {
      alert(`Error deleting trip: ${err.message}`);
    }
  };

  return (
    <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
    <div className="bg-white/90 backdrop-blur-md rounded-[2rem] border border-stone-200/80 p-8" id="saved-trips-container">
      <div className="flex items-center gap-3 mb-6 border-b border-stone-200/60 pb-4">
        <div className="p-2.5 bg-stone-50 rounded-xl text-stone-800 border border-stone-200/60">
          <History className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h3 className="text-sm font-serif italic text-stone-900">
            Your Saved Journeys
          </h3>
          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">
            Logged in as {user.username}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center items-center" id="saved-trips-loading">
          <span className="w-6 h-6 border-2 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="text-center py-8 text-xs text-red-500 font-light" id="saved-trips-error">
          {error}
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-10 px-4 border border-dashed border-stone-200 rounded-2xl" id="saved-trips-empty">
          <FolderOpen className="w-8 h-8 text-stone-300 mx-auto mb-3" />
          <h4 className="text-xs font-semibold text-stone-800">No saved itineraries yet</h4>
          <p className="text-[11px] text-stone-500 mt-1.5 max-w-xs mx-auto leading-relaxed font-light">
            Plan a trip above and click "Save Itinerary" to store it securely in your dashboard.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1" id="saved-trips-list">
          {trips.map((trip) => {
            const isActive = activeItineraryId === trip.id;
            return (
              <div
                id={`saved-trip-item-${trip.id}`}
                key={trip.id}
                onClick={() => onSelectTrip(trip)}
                className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex justify-between items-center ${
                  isActive
                    ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500/10'
                    : 'bg-stone-50/50 hover:bg-stone-50 border-stone-200/60 hover:border-stone-200'
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <h4 className="text-xs font-serif italic text-stone-900 truncate flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    {trip.destination}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-bold mt-2 font-mono uppercase tracking-wider">
                    <span>{trip.durationDays} Days</span>
                    <span>•</span>
                    <span className="capitalize text-orange-600">{trip.budget}</span>
                    <span>•</span>
                    <span className="capitalize truncate max-w-[100px]">
                      {trip.interests[0]}{trip.interests.length > 1 && `, +${trip.interests.length - 1}`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    id={`delete-trip-btn-${trip.id}`}
                    onClick={(e) => handleDelete(e, trip.id)}
                    className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                    title="Delete saved itinerary"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ArrowRight className={`w-4 h-4 text-stone-400 transition-all ${isActive ? 'translate-x-0.5 text-orange-500' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
    </Tilt>
  );
}
