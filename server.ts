import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { simpleDb } from './src/db/simpleDb.js';
import { User, Itinerary } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy instantiation helper for Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.');
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// Ensure database is initialized
try {
  simpleDb.getData();
  console.log('Local db.json database initialized successfully.');
} catch (err) {
  console.error('Failed to initialize db.json database:', err);
}

// ----------------------------------------------------
// AUTHENTICATION ENDPOINTS
// ----------------------------------------------------

app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const existingUser = simpleDb.getUserByUsername(username);
  if (existingUser) {
    res.status(400).json({ error: 'Username is already taken' });
    return;
  }

  const newUser: User = {
    id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    username,
    createdAt: new Date().toISOString(),
  };

  // In a real production app we would hash the password. Here we store simply for development/demo.
  const userWithPass = { ...newUser, password };
  
  const data = simpleDb.getData();
  data.users.push(userWithPass);
  simpleDb.saveData(data);

  res.status(201).json({ user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const data = simpleDb.getData();
  const foundUser = data.users.find(
    u => u.username.toLowerCase() === username.toLowerCase() && (u as any).password === password
  );

  if (!foundUser) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const safeUser: User = {
    id: foundUser.id,
    username: foundUser.username,
    createdAt: foundUser.createdAt,
  };

  res.json({ user: safeUser });
});

// ----------------------------------------------------
// ITINERARY GENERATION & SAVING ENDPOINTS
// ----------------------------------------------------

app.post('/api/itinerary/generate', async (req, res) => {
  const { destination, budget, interests, durationDays = 3, travelDate, origin } = req.body;

  if (!destination || !budget || !interests || !Array.isArray(interests)) {
    res.status(400).json({ error: 'Destination, budget, and interests list are required.' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Generate a comprehensive travel itinerary for a trip to: ${destination}.
Key Details:
- Budget Profile: ${budget}
- Traveler Interests: ${interests.join(', ')}
- Duration: ${durationDays} days
${travelDate ? `- Planned Date of Travel: ${travelDate}` : ''}
${origin ? `- Trip Origin/Starting Location: ${origin}` : ''}

Please provide a highly detailed plan inside a single JSON object with the following fields:
{
  "summary": "A beautiful 1-2 sentence overview of what makes this trip special.",
  "distance": "Calculated or estimated route distance from '${origin || 'the starting location'}' to '${destination}' in miles or kilometers (e.g., '3,450 miles' or '450 km' as appropriate). If origin is not provided, estimate from a major international hub or state 'Varies'.",
  "weather": {
    "temp": 72, // Average predicted temperature at '${destination}' specifically for the travel date/month '${travelDate || 'the current season'}' in Fahrenheit or Celsius (depending on standard local units)
    "condition": "Sunny", // e.g., "Sunny", "Rainy", "Cloudy", "Windy", "Snowy", "Humid"
    "humidity": 60, // percentage
    "windSpeed": "12 mph",
    "bestPackingTip": "A friendly personalized packing tip based on the weather at '${destination}' around the date '${travelDate || 'the trip month'}'.",
    "forecast": [
      { "day": "Day 1", "temp": 72, "condition": "Sunny" },
      { "day": "Day 2", "temp": 74, "condition": "Partly Cloudy" },
      { "day": "Day 3", "temp": 70, "condition": "Rainy" }
    ]
  },
  "stays": [
    {
      "id": "stay-1",
      "name": "Stay Accommodation Name",
      "description": "Short description of why it fits this budget and vibe.",
      "priceRange": "$ or $$ or $$$ matching budget",
      "rating": 4.8,
      "bookingUrl": "https://www.booking.com/searchresults.html?ss=DestinationName",
      "coordinates": { "x": 30, "y": 40 } // x and y as numbers (10 to 90) representing layout on a 100x100 canvas
    }
  ],
  "days": [
    {
      "dayNumber": 1,
      "title": "Adventure Day or Culture Day",
      "routeDescription": "Brief description of the day's movement route.",
      "activities": [
        {
          "name": "Activity Name",
          "description": "What to do, details of the experience.",
          "time": "09:00 AM",
          "cost": "$15 or Free",
          "category": "adventure", // adventure, historical, foodie, relaxation, shopping, nature, culture
          "locationName": "Location Sight Name",
          "coordinates": { "x": 45, "y": 30 }
        }
      ],
      "dining": [
        {
          "mealType": "Lunch",
          "name": "Restaurant Name",
          "description": "Must try item or food vibe.",
          "cost": "$$",
          "rating": 4.5,
          "locationName": "Foodie Spot Area",
          "coordinates": { "x": 50, "y": 35 }
        }
      ]
    }
  ]
}

CRITICAL RULES FOR PLOTTING COORDINATES:
1. Ensure every coordinate (x, y) is an integer between 10 and 90.
2. The coordinate (x, y) represents a 2D position. Please cluster stays and activities to represent travel routes. The hotel stay should be placed centrally (e.g. at a specific x, y), and activities for each day should cluster around each other so that drawing connecting lines creates a clean geographical tour!
3. Provide stays count: exactly 3 curated stays for options.
4. All booking links must be clean search query URLs on popular sites like Booking.com, TripAdvisor, or Hotels.com with the query pre-filled with the destination and stay name.

Provide ONLY the raw JSON block without markdown wrappers like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: 'You are WanderPlan AI, an elite travel architect. Create extremely detailed, realistic, and high-quality travel plans that perfectly match budget profiles and client interest profiles. Always respond in valid JSON conforming to the requested schema. Generate logical 2D coordinate paths for a map projection.',
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini model returned an empty response.');
    }

    // Parse the JSON data securely
    const cleanJsonText = text.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    const itineraryData = JSON.parse(cleanJsonText);

    const fullItinerary: Itinerary = {
      id: `itinerary-${Date.now()}`,
      destination,
      budget,
      interests,
      durationDays,
      travelDate,
      origin,
      ...itineraryData,
      createdAt: new Date().toISOString(),
    };

    res.json(fullItinerary);
  } catch (error: any) {
    console.error('Error generating itinerary:', error);
    res.status(500).json({ error: error.message || 'An error occurred while planning your travel.' });
  }
});

// Save Itinerary
app.post('/api/itinerary/save', (req, res) => {
  const { userId, itinerary } = req.body;
  if (!userId || !itinerary) {
    res.status(400).json({ error: 'User ID and itinerary are required' });
    return;
  }

  const fullItinerary = {
    ...itinerary,
    userId,
    savedAt: new Date().toISOString(),
  };

  try {
    simpleDb.saveItinerary(fullItinerary);
    res.json({ success: true, itinerary: fullItinerary });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get User's Itineraries
app.get('/api/itineraries', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    res.status(400).json({ error: 'User ID is required' });
    return;
  }

  try {
    const list = simpleDb.getItineraries(userId as string);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Itinerary
app.delete('/api/itineraries/:id', (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;

  if (!id || !userId) {
    res.status(400).json({ error: 'Itinerary ID and User ID are required' });
    return;
  }

  try {
    simpleDb.deleteItinerary(id, userId as string);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// TRAVEL ASSISTANT CHATBOT ENDPOINT
// ----------------------------------------------------

app.post('/api/chat', async (req, res) => {
  const { message, itinerary, history = [] } = req.body;

  if (!message) {
    res.status(400).json({ error: 'Message content is required.' });
    return;
  }

  try {
    const ai = getGeminiClient();

    const itineraryContext = itinerary
      ? `The user is currently viewing their travel itinerary to "${itinerary.destination}" for ${itinerary.durationDays} days.
Budget Level: ${itinerary.budget}
Interests: ${itinerary.interests.join(', ')}
Summary of the trip: ${itinerary.summary}
Recommended Stays: ${itinerary.stays.map((s: any) => s.name).join(', ')}
Daily plans: ${JSON.stringify(
          itinerary.days.map((d: any) => ({
            day: d.dayNumber,
            title: d.title,
            route: d.routeDescription,
            activities: d.activities.map((a: any) => a.name),
            meals: d.dining.map((m: any) => m.name),
          }))
        )}`
      : 'No active itinerary has been generated yet. Offer helpful destination recommendations, pack checklists, or planning assistance.';

    const systemInstruction = `You are WanderBot, an expert, enthusiastic travel assistant embedded in WanderPlan AI.
Your goal is to answer questions about the generated itinerary, offer pack lists, advise on local norms, recommend budget tips, suggest modifications, or give packing recommendations.
Keep responses concise, readable, and beautifully formatted (use Markdown list structure where appropriate).
Stay positive, encouraging, and focused entirely on helping them experience a perfect journey.

Current Travel Context:
${itineraryContext}`;

    // Format chat history for @google/genai
    const contents = [
      ...history.map((h: any) => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents as any,
      config: {
        systemInstruction,
      },
    });

    const text = response.text;
    res.json({ text });
  } catch (error: any) {
    console.error('Error in chatbot service:', error);
    res.status(500).json({ error: error.message || 'The travel assistant chatbot encountered an issue.' });
  }
});

// ----------------------------------------------------
// VITE DEV SERVER / STATIC ASSETS ROUTING
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
