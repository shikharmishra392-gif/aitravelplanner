export interface User {
  id: string;
  username: string;
  password?: string; // Stored securely/simply on the backend
  createdAt: string;
}

export interface WeatherForecastDay {
  day: string;
  temp: number;
  condition: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: string;
  bestPackingTip: string;
  forecast: WeatherForecastDay[];
}

export interface Coordinate {
  x: number; // Percentage coordinate (0-100) for drawing on custom interactive canvas
  y: number; // Percentage coordinate (0-100) for drawing on custom interactive canvas
}

export interface Stay {
  id: string;
  name: string;
  description: string;
  priceRange: string;
  rating: number;
  bookingUrl: string;
  coordinates: Coordinate;
}

export interface Activity {
  name: string;
  description: string;
  time: string;
  cost: string;
  category: 'adventure' | 'historical' | 'foodie' | 'relaxation' | 'shopping' | 'nature' | 'culture';
  locationName: string;
  coordinates: Coordinate;
}

export interface Dining {
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  name: string;
  description: string;
  cost: string;
  rating: number;
  locationName: string;
  coordinates: Coordinate;
}

export interface DayPlan {
  dayNumber: number;
  title: string;
  activities: Activity[];
  dining: Dining[];
  routeDescription: string;
}

export interface Itinerary {
  id: string;
  userId?: string;
  destination: string;
  budget: 'backpacker' | 'mid-range' | 'luxury';
  interests: string[];
  durationDays: number;
  summary: string;
  weather: WeatherData;
  stays: Stay[];
  days: DayPlan[];
  createdAt: string;
  travelDate?: string;
  origin?: string;
  distance?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
