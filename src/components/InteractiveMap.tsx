import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Compass, Map, Hotel, Navigation, Flame, Eye, Landmark, 
  Utensils, Calendar, ExternalLink, RefreshCw, ZoomIn, Info 
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';
import { Itinerary, Stay, Activity, Dining, Coordinate } from '../types.js';

interface InteractiveMapProps {
  itinerary: Itinerary;
}

interface SelectedNode {
  type: 'stay' | 'activity' | 'dining';
  dayNumber?: number;
  data: any;
  coordinates: Coordinate;
}

export default function InteractiveMap({ itinerary }: InteractiveMapProps) {
  const [activeDayFilter, setActiveDayFilter] = useState<number | 'all'>('all');
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);

  const colors = [
    'stroke-orange-500 text-orange-600 fill-orange-500', 
    'stroke-amber-600 text-amber-600 fill-amber-600', 
    'stroke-stone-600 text-stone-600 fill-stone-600',
    'stroke-orange-600 text-orange-700 fill-orange-600',
    'stroke-stone-400 text-stone-400 fill-stone-400',
    'stroke-orange-400 text-orange-500 fill-orange-400',
    'stroke-stone-500 text-stone-500 fill-stone-500'
  ];

  const getDayColorClass = (dayNum: number) => {
    return colors[(dayNum - 1) % colors.length];
  };

  const currentStay = itinerary.stays[0] || { name: 'Hotel Base', coordinates: { x: 50, y: 50 } };

  // Calculate paths for each day
  // Path starts at stay coordinates -> daily activity 1 -> dining 1 -> activity 2 ... -> back to stay
  const daysWithPaths = itinerary.days.map((day) => {
    const points: Coordinate[] = [currentStay.coordinates];
    
    // Interleave activities and dining to form a logical route
    const maxLen = Math.max(day.activities.length, day.dining.length);
    for (let i = 0; i < maxLen; i++) {
      if (day.activities[i]) points.push(day.activities[i].coordinates);
      if (day.dining[i]) points.push(day.dining[i].coordinates);
    }
    
    points.push(currentStay.coordinates); // Return to hotel
    return {
      dayNumber: day.dayNumber,
      title: day.title,
      points
    };
  });

  return (
    <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
    <div className="bg-white/90 backdrop-blur-md rounded-[2rem] border border-stone-200/80 p-8 relative" id="interactive-map-root">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-6">
        <div>
          <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] flex items-center gap-1.5">
            <Map className="w-4 h-4 text-orange-500" />
            Interactive Vector Tour Map
          </h3>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed font-light">
            Plotted routes, stays, and dining clusters across 2D grid
          </p>
        </div>

        {/* Day Filter Slider/Chips */}
        <div className="flex flex-wrap gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/40" id="map-filters">
          <button
            id="map-filter-all"
            onClick={() => { setActiveDayFilter('all'); setSelectedNode(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all uppercase tracking-wider cursor-pointer ${
              activeDayFilter === 'all'
                ? 'bg-orange-500 text-white shadow-sm font-bold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            All Days
          </button>
          {itinerary.days.map((day) => (
            <button
              id={`map-filter-day-${day.dayNumber}`}
              key={day.dayNumber}
              onClick={() => { setActiveDayFilter(day.dayNumber); setSelectedNode(null); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                activeDayFilter === day.dayNumber
                  ? 'bg-orange-500 text-white shadow-sm font-bold'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map Box */}
      <div className="relative aspect-square w-full rounded-2xl bg-[#FAF9F6] border border-stone-200 overflow-hidden" id="vector-map-canvas">
        {/* Topographic Background elements */}
        <div className="absolute inset-0 select-none opacity-30 pointer-events-none" id="topo-elements">
          {/* Radial Topo rings */}
          <div className="absolute top-[20%] left-[30%] w-[300px] h-[300px] border border-stone-200/60 rounded-full border-dashed animate-pulse" />
          <div className="absolute top-[20%] left-[30%] w-[200px] h-[200px] border border-stone-200/30 rounded-full" />
          <div className="absolute top-[20%] left-[30%] w-[100px] h-[100px] border border-stone-200/30 rounded-full" />
          
          <div className="absolute bottom-[10%] right-[15%] w-[400px] h-[400px] border border-stone-200/60 rounded-full border-dashed" />
          <div className="absolute bottom-[10%] right-[15%] w-[250px] h-[250px] border border-stone-200/30 rounded-full" />

          {/* Technic coordinate lines */}
          <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
            {Array.from({ length: 100 }).map((_, i) => (
              <div key={i} className="border-[0.25px] border-stone-200/30" />
            ))}
          </div>
        </div>

        {/* Compass Overlay */}
        <div className="absolute bottom-4 left-4 p-2.5 bg-white/80 backdrop-blur-md rounded-xl border border-stone-200 flex items-center gap-2 select-none pointer-events-none">
          <Compass className="w-4 h-4 text-orange-500 animate-spin-slow" />
          <div className="font-mono text-[9px] text-stone-500 font-bold leading-none uppercase tracking-wider">
            GRID NORTH
            <div className="text-[7px] text-stone-300 mt-0.5">WANDER_SYS_1.0</div>
          </div>
        </div>

        {/* SVG Drawing Canvas for Paths */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" id="map-svg">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 2 L 10 5 L 0 8 z" className="fill-orange-500" />
            </marker>
          </defs>

          {/* Render Route Polylines */}
          {daysWithPaths.map((dayPath) => {
            const isVisible = activeDayFilter === 'all' || activeDayFilter === dayPath.dayNumber;
            const colorClass = getDayColorClass(dayPath.dayNumber);
            const strokeColor = colorClass.split(' ')[0]; // Extract stroke color

            // Construct SVG path points d attribute "M x y L x2 y2 ..."
            const dAttr = dayPath.points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

            return (
              <g key={dayPath.dayNumber} className={`transition-all duration-500 ${isVisible ? 'opacity-100' : 'opacity-10'}`}>
                {/* Glow under line */}
                <path
                  d={dAttr}
                  fill="none"
                  strokeWidth="1.2"
                  className={`${strokeColor} opacity-30 blur-[1px]`}
                />
                {/* Main animated path */}
                <path
                  d={dAttr}
                  fill="none"
                  strokeWidth="0.6"
                  strokeDasharray="2 1.5"
                  className={`${strokeColor} stroke-dash-animated`}
                />
              </g>
            );
          })}
        </svg>

        {/* Render Stay Node (Hotel Base) */}
        {itinerary.stays.map((stay, idx) => {
          const isSelected = selectedNode?.type === 'stay' && selectedNode.data.id === stay.id;
          return (
            <button
              id={`map-node-stay-${idx}`}
              key={stay.id}
              onClick={() => setSelectedNode({ type: 'stay', data: stay, coordinates: stay.coordinates })}
              style={{ left: `${stay.coordinates.x}%`, top: `${stay.coordinates.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer focus:outline-none"
            >
              <span className={`absolute inset-0 w-8 h-8 rounded-full bg-orange-500/10 animate-ping opacity-60 ${isSelected ? 'scale-150' : 'scale-100'}`} />
              <div className={`p-1.5 rounded-xl border transition-all duration-300 ${
                isSelected 
                  ? 'bg-orange-500 border-white text-white scale-125 shadow-lg' 
                  : 'bg-white border-orange-500/40 text-orange-600 group-hover:scale-115 shadow-sm'
              }`}>
                <Hotel className="w-4 h-4 shrink-0" />
              </div>
            </button>
          );
        })}

        {/* Render Day Activity/Dining Nodes */}
        {itinerary.days.map((day) => {
          const isDayVisible = activeDayFilter === 'all' || activeDayFilter === day.dayNumber;
          const dayColorClass = getDayColorClass(day.dayNumber);

          return (
            <g key={day.dayNumber} className={`transition-all duration-300 ${isDayVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              {/* Activity Nodes */}
              {day.activities.map((act, actIdx) => {
                const isSelected = selectedNode?.type === 'activity' && selectedNode.data.name === act.name;
                return (
                  <button
                    id={`map-node-act-${day.dayNumber}-${actIdx}`}
                    key={`act-${act.name}-${actIdx}`}
                    onClick={() => setSelectedNode({ type: 'activity', dayNumber: day.dayNumber, data: act, coordinates: act.coordinates })}
                    style={{ left: `${act.coordinates.x}%`, top: `${act.coordinates.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 cursor-pointer focus:outline-none"
                  >
                    <div className={`p-1 rounded-lg border transition-all duration-200 ${
                      isSelected
                        ? 'bg-orange-400 border-white text-white scale-125'
                        : `bg-white border-stone-200 hover:border-orange-500 text-stone-700 group-hover:scale-110 shadow-xs`
                    }`}>
                      <Landmark className="w-3 h-3" />
                    </div>
                  </button>
                );
              })}

              {/* Dining Nodes */}
              {day.dining.map((dine, dineIdx) => {
                const isSelected = selectedNode?.type === 'dining' && selectedNode.data.name === dine.name;
                return (
                  <button
                    id={`map-node-dine-${day.dayNumber}-${dineIdx}`}
                    key={`dine-${dine.name}-${dineIdx}`}
                    onClick={() => setSelectedNode({ type: 'dining', dayNumber: day.dayNumber, data: dine, coordinates: dine.coordinates })}
                    style={{ left: `${dine.coordinates.x}%`, top: `${dine.coordinates.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 cursor-pointer focus:outline-none"
                  >
                    <div className={`p-1 rounded-lg border transition-all duration-200 ${
                      isSelected
                        ? 'bg-orange-500 border-white text-white scale-125'
                        : `bg-white border-stone-200 hover:border-orange-500 text-stone-700 group-hover:scale-110 shadow-xs`
                    }`}>
                      <Utensils className="w-3 h-3" />
                    </div>
                  </button>
                );
              })}
            </g>
          );
        })}

        {/* Selected Node Info Card Overlay */}
        {selectedNode && (
          <motion.div 
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-80 p-5 bg-white rounded-xl border border-stone-200/80 shadow-xl z-30 animate-fade-in"
            id="map-node-info-popup"
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                selectedNode.type === 'stay' 
                  ? 'bg-orange-50 text-orange-600 border border-orange-100' 
                  : 'bg-stone-50 text-stone-600 border border-stone-200'
              }`}>
                {selectedNode.type} {selectedNode.dayNumber && `• Day ${selectedNode.dayNumber}`}
              </span>
              <button 
                id="close-map-popup"
                onClick={() => setSelectedNode(null)} 
                className="text-stone-400 hover:text-stone-700 font-mono text-xs p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <h4 className="text-sm font-serif italic text-stone-900 leading-tight">
              {selectedNode.data.name}
            </h4>
            <p className="text-stone-600 text-xs mt-1.5 leading-relaxed font-light">
              {selectedNode.data.description}
            </p>

            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-stone-100">
              <div>
                <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Cost/Price</span>
                <p className="text-xs font-bold text-orange-600 mt-0.5">
                  {selectedNode.data.cost || selectedNode.data.priceRange || 'Varies'}
                </p>
              </div>
              <div>
                <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Location</span>
                <p className="text-xs font-bold text-stone-800 mt-0.5 truncate">
                  {selectedNode.data.locationName || 'Central Area'}
                </p>
              </div>
            </div>

            {selectedNode.type === 'stay' && selectedNode.data.bookingUrl && (
              <a
                id="map-popup-book-link"
                href={selectedNode.data.bookingUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-1.5 transition-all"
              >
                Book Accommodation
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </motion.div>
        )}
      </div>

      {/* Map Legend */}
      <div className="grid grid-cols-3 gap-2 mt-4 p-4 bg-stone-50 rounded-xl border border-stone-200/60" id="map-legend">
        <div className="flex items-center gap-2 justify-center">
          <div className="w-4 h-4 rounded-md bg-white border border-orange-500/40 text-orange-600 flex items-center justify-center">
            <Hotel className="w-2.5 h-2.5" />
          </div>
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Hotel Stay</span>
        </div>
        <div className="flex items-center gap-2 justify-center">
          <div className="w-4 h-4 rounded-md bg-white border border-stone-200 text-stone-700 flex items-center justify-center">
            <Landmark className="w-2.5 h-2.5" />
          </div>
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Activity</span>
        </div>
        <div className="flex items-center gap-2 justify-center">
          <div className="w-4 h-4 rounded-md bg-white border border-stone-200 text-stone-700 flex items-center justify-center">
            <Utensils className="w-2.5 h-2.5" />
          </div>
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Food / Cafe</span>
        </div>
      </div>
    </div>
    </Tilt>
  );
}
