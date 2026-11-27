import fs from 'fs';
import path from 'path';
import { User, Itinerary } from '../types.js';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface Schema {
  users: User[];
  itineraries: Itinerary[];
}

function initDb(): Schema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading database file, initializing fresh:', err);
  }

  const initial: Schema = { users: [], itineraries: [] };
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to create db.json:', err);
  }
  return initial;
}

export const simpleDb = {
  getData(): Schema {
    return initDb();
  },

  saveData(data: Schema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error saving data to db.json:', err);
    }
  },

  getUsers(): User[] {
    return this.getData().users;
  },

  getUserByUsername(username: string): User | undefined {
    return this.getUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
  },

  addUser(user: User) {
    const data = this.getData();
    data.users.push(user);
    this.saveData(data);
  },

  getItineraries(userId?: string): Itinerary[] {
    const itineraries = this.getData().itineraries;
    if (userId) {
      return itineraries.filter(it => it.userId === userId);
    }
    return itineraries;
  },

  saveItinerary(itinerary: Itinerary) {
    const data = this.getData();
    // Remove if already exists (overwrite)
    data.itineraries = data.itineraries.filter(it => it.id !== itinerary.id);
    data.itineraries.push(itinerary);
    this.saveData(data);
  },

  deleteItinerary(id: string, userId: string) {
    const data = this.getData();
    data.itineraries = data.itineraries.filter(it => !(it.id === id && it.userId === userId));
    this.saveData(data);
  }
};
