import { WeatherData } from '../types.js';
import { motion } from 'motion/react';
import { 
  Sun, Cloud, CloudRain, Wind, Droplets, Snowflake, 
  HelpCircle, Compass, Thermometer, ShieldCheck, Plane 
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';

interface WeatherWidgetProps {
  weather: WeatherData;
  destination: string;
  travelDate?: string;
  origin?: string;
  distance?: string;
}

const getWeatherIcon = (condition: string, size = 32) => {
  const cond = condition.toLowerCase();
  if (cond.includes('sun') || cond.includes('clear')) {
    return <Sun size={size} className="text-orange-500 animate-spin-slow" />;
  } else if (cond.includes('rain') || cond.includes('shower') || cond.includes('drizzle')) {
    return <CloudRain size={size} className="text-orange-400 animate-bounce" />;
  } else if (cond.includes('snow') || cond.includes('freeze')) {
    return <Snowflake size={size} className="text-orange-300" />;
  } else if (cond.includes('cloud') || cond.includes('overcast') || cond.includes('mist') || cond.includes('fog')) {
    return <Cloud size={size} className="text-stone-300" />;
  } else if (cond.includes('wind')) {
    return <Wind size={size} className="text-stone-400" />;
  }
  return <Sun size={size} className="text-orange-500" />;
};

export default function WeatherWidget({ weather, destination, travelDate, origin, distance }: WeatherWidgetProps) {
  const isRainy = weather.condition.toLowerCase().includes('rain');
  const isSunny = weather.condition.toLowerCase().includes('sun') || weather.condition.toLowerCase().includes('clear');

  const formatDisplayDate = (dateString: string) => {
    try {
      const parsedDate = new Date(dateString);
      if (isNaN(parsedDate.getTime())) return dateString;
      return parsedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
    <div className="bg-white/90 backdrop-blur-md rounded-[2rem] border border-stone-200/80 p-8 overflow-hidden relative" id="weather-widget">
      {/* Dynamic Background Glow based on weather */}
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full filter blur-3xl opacity-5 -mr-6 -mt-6 transition-all duration-500 ${
        isSunny ? 'bg-orange-500' : isRainy ? 'bg-orange-600' : 'bg-stone-400'
      }`} />

      <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.25em] mb-6 flex items-center gap-1.5">
        <Compass className="w-4 h-4 text-orange-500" />
        Live Weather Forecast & Journey Metrics
      </h3>

      {/* Journey Metrics Dashboard Row */}
      {(travelDate || origin || distance) && (
        <div className="mb-6 p-5 bg-orange-50/50 border border-orange-100 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4" id="weather-journey-metrics">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-100">
              <Plane className="w-4 h-4 animate-pulse text-orange-500" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-stone-400 uppercase tracking-[0.15em]">Transit Route Path</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs font-semibold text-stone-800">{origin || 'Origin'}</span>
                <span className="text-orange-500 text-xs">➔</span>
                <span className="text-xs font-semibold text-stone-900">{destination}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 md:gap-8 border-t md:border-t-0 md:border-l border-stone-200/60 pt-3 md:pt-0 md:pl-6">
            {distance && (
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-[0.15em]">Est. Distance</p>
                <p className="text-xs font-bold text-orange-600 mt-0.5">{distance}</p>
              </div>
            )}
            {travelDate && (
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-[0.15em]">Departure Date</p>
                <p className="text-xs font-bold text-stone-800 mt-0.5">{formatDisplayDate(travelDate)}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Current Weather Card */}
        <div className="md:col-span-5 flex items-center gap-5 bg-stone-50 p-5 rounded-xl border border-stone-200/60">
          <div className="p-3 bg-white rounded-lg border border-stone-200 shadow-sm">
            {getWeatherIcon(weather.condition, 36)}
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-serif italic text-stone-900 tracking-tight">
                {weather.temp}°
              </span>
              <span className="text-stone-400 font-bold text-xs uppercase">F</span>
            </div>
            <p className="text-sm font-semibold text-stone-800 capitalize mt-0.5">
              {weather.condition}
            </p>
            <p className="text-[11px] text-stone-400 mt-1">
              Current Vibe in {destination.split(',')[0]}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="md:col-span-7 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 bg-stone-50/50 p-3 rounded-xl border border-stone-200/60">
            <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest">Humidity</p>
              <p className="text-xs font-bold text-stone-800">{weather.humidity}%</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-stone-50/50 p-3 rounded-xl border border-stone-200/60">
            <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest">Wind Speed</p>
              <p className="text-xs font-bold text-stone-800">{weather.windSpeed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Packing Assistant Alert */}
      <div className="mt-6 p-5 rounded-xl bg-orange-50 border border-orange-100 flex items-start gap-3">
        <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600 shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-orange-600">WanderBot Packing Recommendation</h4>
          <p className="text-xs text-stone-600 leading-relaxed mt-1 font-light">
            {weather.bestPackingTip}
          </p>
        </div>
      </div>

      {/* 3-Day Forecast Strip */}
      <div className="mt-6 pt-6 border-t border-stone-200/60">
        <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em] mb-4">3-Day Forecast Trend</h4>
        <div className="grid grid-cols-3 gap-4">
          {weather.forecast.map((fc, idx) => (
            <div 
              key={idx} 
              className="p-4 bg-stone-50/60 hover:bg-stone-50 rounded-xl border border-stone-200/60 hover:border-orange-500/20 flex flex-col items-center text-center transition-all duration-200"
            >
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">{fc.day}</span>
              <div className="my-1.5 bg-white p-2 rounded-lg border border-stone-200 shadow-sm">
                {getWeatherIcon(fc.condition, 20)}
              </div>
              <span className="text-lg font-serif italic text-stone-800 mt-1">{fc.temp}°</span>
              <span className="text-[10px] text-stone-500 truncate w-full mt-1 capitalize font-light">{fc.condition}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
    </Tilt>
  );
}
