import { Vehicle } from '../components/VehicleCard';
import { Review } from '../components/ReviewsFeed';
import { Contact } from '../components/ContactCard';
import { ChatMessage } from '../components/ChatScreen';

// Romanian cities with coords
export const CITIES = {
  bucuresti: { name: 'București', latitude: 44.4268, longitude: 26.1025 },
  cluj: { name: 'Cluj-Napoca', latitude: 46.7712, longitude: 23.6236 },
  timisoara: { name: 'Timișoara', latitude: 45.7489, longitude: 21.2087 },
  iasi: { name: 'Iași', latitude: 47.1585, longitude: 27.6014 },
  brasov: { name: 'Brașov', latitude: 45.6427, longitude: 25.5887 },
  constanta: { name: 'Constanța', latitude: 44.1598, longitude: 28.6348 },
  sibiu: { name: 'Sibiu', latitude: 45.7983, longitude: 24.1256 },
  pitesti: { name: 'Pitești', latitude: 44.8565, longitude: 24.8692 },
  buzau: { name: 'Buzău', latitude: 45.1500, longitude: 26.8333 },
  ploiesti: { name: 'Ploiești', latitude: 44.9433, longitude: 26.0139 },
};

// Route: Bucuresti -> Cluj via Pitesti, Sibiu
export const ROUTE_BUC_CLUJ = [
  CITIES.bucuresti,
  CITIES.pitesti,
  CITIES.sibiu,
  CITIES.cluj,
];

export const MOCK_INTERMEDIATE_CITIES = [
  { ...CITIES.pitesti, suggested: true },
  { ...CITIES.sibiu, suggested: true },
  { ...CITIES.brasov, suggested: false },
];

// Mock drivers
export const MOCK_DRIVERS = [
  {
    id: 'driver-1',
    name: 'Andrei Popescu',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100',
    rating: 4.9,
    verified_phone: true,
    verified_id: true,
    vehicles: ['v-1'],
    preferences: ['muzica', 'no_smoking'],
  },
  {
    id: 'driver-2',
    name: 'Maria Ionescu',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100',
    rating: 4.7,
    verified_phone: true,
    verified_id: false,
    vehicles: ['v-2'],
    preferences: ['pet_friendly', 'talkative'],
  },
];

// Mock passengers
export const MOCK_PASSENGERS = [
  {
    id: 'passenger-1',
    name: 'Elena Dumitrescu',
    rating: 4.8,
    avatar_initial: 'E',
  },
  {
    id: 'passenger-2',
    name: 'Mihai Georgescu',
    rating: 4.6,
    avatar_initial: 'M',
  },
  {
    id: 'passenger-3',
    name: 'Ana Stanescu',
    rating: 4.9,
    avatar_initial: 'A',
  },
];

// Mock vehicles
export const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v-1', model: 'Volkswagen Golf 7', color: '#333333', licensePlate: 'B 123 ABC', seats: 4 },
  { id: 'v-2', model: 'Dacia Logan', color: '#FFFFFF', licensePlate: 'CJ 45 XYZ', seats: 4 },
  { id: 'v-3', model: 'BMW Seria 3', color: '#0A84FF', licensePlate: 'B 789 DEF', seats: 4 },
];

// Mock rides
export const MOCK_RIDES = [
  {
    id: 'ride-1',
    driver_id: 'driver-1',
    driver_name: 'Andrei Popescu',
    driver_rating: 4.9,
    departure: 'București',
    destination: 'Cluj-Napoca',
    departure_coord: CITIES.bucuresti,
    destination_coord: CITIES.cluj,
    date: '2025-01-20',
    time: '08:00',
    departure_time: '2025-01-20T08:00:00Z',
    price: 60,
    available_seats: 3,
    booked_seats: 1,
    accept_packages: true,
    preferences: ['muzica', 'no_smoking'],
    status: 'active',
    seats: [
      { id: 'front_right', price: 70, row: 'front', position: 'right', label: 'Față Dreapta' },
      { id: 'back_left', price: 55, row: 'back', position: 'left', label: 'Spate Stânga' },
      { id: 'back_center', price: 50, row: 'back', position: 'center', label: 'Spate Centru' },
      { id: 'back_right', price: 55, row: 'back', position: 'right', label: 'Spate Dreapta' },
    ],
    package_price_s: 15,
    package_price_m: 30,
    package_price_l: 50,
    vehicle: MOCK_VEHICLES[0],
  },
  {
    id: 'ride-2',
    driver_id: 'driver-2',
    driver_name: 'Maria Ionescu',
    driver_rating: 4.7,
    departure: 'Cluj-Napoca',
    destination: 'Timișoara',
    departure_coord: CITIES.cluj,
    destination_coord: CITIES.timisoara,
    date: '2025-01-21',
    time: '14:00',
    departure_time: '2025-01-21T14:00:00Z',
    price: 45,
    available_seats: 2,
    booked_seats: 0,
    accept_packages: false,
    preferences: ['pet_friendly', 'ladies_only'],
    status: 'active',
    seats: [
      { id: 'front_right', price: 50, row: 'front', position: 'right', label: 'Față Dreapta' },
      { id: 'back_left', price: 40, row: 'back', position: 'left', label: 'Spate Stânga' },
      { id: 'back_center', price: 40, row: 'back', position: 'center', label: 'Spate Centru' },
      { id: 'back_right', price: 40, row: 'back', position: 'right', label: 'Spate Dreapta' },
    ],
    vehicle: MOCK_VEHICLES[1],
  },
];

// Mock booking requests (for tinder swipe)
export const MOCK_BOOKING_REQUESTS = [
  {
    id: 'req-1',
    ride_id: 'ride-1',
    type: 'passenger' as const,
    passenger: MOCK_PASSENGERS[0],
    seats: 1,
    seatId: 'back_left',
    pickupNote: 'La stația de metrou Piața Unirii',
    status: 'pending' as const,
    createdAt: '2025-01-19T10:30:00Z',
  },
  {
    id: 'req-2',
    ride_id: 'ride-1',
    type: 'passenger' as const,
    passenger: MOCK_PASSENGERS[1],
    seats: 2,
    seatId: 'back_center',
    pickupNote: null,
    status: 'pending' as const,
    createdAt: '2025-01-19T11:00:00Z',
  },
  {
    id: 'req-3',
    ride_id: 'ride-1',
    type: 'package' as const,
    sender: { id: 'sender-1', name: 'Ion Vasilescu', rating: 4.5 },
    packageSize: 'M' as const,
    receiverName: 'Ana Vasilescu',
    receiverCity: 'Cluj-Napoca',
    status: 'pending' as const,
    createdAt: '2025-01-19T11:15:00Z',
  },
];

// Mock confirmed passengers (manifest)
export const MOCK_MANIFEST = {
  passengers: [
    { ...MOCK_PASSENGERS[0], seatId: 'back_left', pickupCity: 'București' },
  ],
  packages: [
    {
      id: 'pkg-1',
      size: 'M' as const,
      senderName: 'Ion Vasilescu',
      receiverName: 'Ana Vasilescu',
      receiverCity: 'Cluj-Napoca',
    },
  ],
};

// Mock bookings (passenger view)
export const MOCK_BOOKINGS = [
  {
    id: 'booking-1',
    ride_id: 'ride-1',
    status: 'accepted',
    seats: 1,
    seatId: 'back_left',
    price: 55,
    departure: 'București',
    destination: 'Cluj-Napoca',
    date: '2025-01-20',
    time: '08:00',
    driverName: 'Andrei Popescu',
    driverRating: 4.9,
    vehicleModel: MOCK_VEHICLES[0].model,
    eta: 45,
  },
  {
    id: 'booking-2',
    ride_id: 'ride-2',
    status: 'in_transit',
    seats: 1,
    seatId: 'front_right',
    price: 50,
    departure: 'Cluj-Napoca',
    destination: 'Timișoara',
    date: '2025-01-21',
    time: '14:00',
    driverName: 'Maria Ionescu',
    driverRating: 4.7,
    vehicleModel: MOCK_VEHICLES[1].model,
    eta: 120,
  },
  {
    id: 'booking-3',
    ride_id: 'ride-3',
    status: 'completed',
    seats: 2,
    price: 70,
    departure: 'Brașov',
    destination: 'București',
    date: '2025-01-10',
    time: '10:00',
    driverName: 'Andrei Popescu',
    driverRating: 4.9,
    vehicleModel: 'Volkswagen Golf 7',
    rated: false,
  },
];

// Mock packages (sender view)
export const MOCK_PACKAGES = [
  {
    id: 'pkg-active-1',
    size: 'M',
    departure: 'București',
    destination: 'Cluj-Napoca',
    receiver_name: 'Ana Vasilescu',
    receiver_phone: '0722 123 456',
    status: 'in_transit',
    price: 30,
    driverName: 'Andrei Popescu',
    vehicleModel: 'Volkswagen Golf 7',
    driver_location: { latitude: 45.2, longitude: 25.1 },
    pin: '4821',
    eta: 90,
  },
  {
    id: 'pkg-delivered-1',
    size: 'S',
    departure: 'București',
    destination: 'Buzău',
    receiver_name: 'Mama',
    receiver_phone: '0733 456 789',
    status: 'delivered',
    price: 15,
    driverName: 'Maria Ionescu',
    vehicleModel: 'Dacia Logan',
    pin: '7293',
    delivered_at: '2025-01-15T16:30:00Z',
  },
];

// Mock reviews
export const MOCK_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    authorName: 'Elena Dumitrescu',
    authorInitial: 'E',
    rating: 5,
    text: 'Șofer excelent! Mașină curată, punctual, conversație plăcută.',
    date: '15 ian 2025',
  },
  {
    id: 'rev-2',
    authorName: 'Mihai Georgescu',
    authorInitial: 'M',
    rating: 4,
    text: 'A condus bine, am ajuns la timp. Recomand!',
    date: '12 ian 2025',
  },
  {
    id: 'rev-3',
    authorName: 'Ana Stanescu',
    authorInitial: 'A',
    rating: 5,
    text: '',
    date: '10 ian 2025',
  },
];

// Mock contacts (sender address book)
export const MOCK_CONTACTS: Contact[] = [
  { id: 'c-1', nickname: 'Mama', city: 'Buzău', phone: '0733 456 789' },
  { id: 'c-2', nickname: 'Frate Cămin', city: 'Cluj-Napoca', phone: '0744 789 012' },
  { id: 'c-3', nickname: 'Ana (soră)', city: 'Timișoara', phone: '0755 321 654' },
];

// Mock chat messages
export const MOCK_GROUP_CHAT: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'driver-1',
    senderName: 'Andrei Popescu',
    content: 'Bună ziua! Plecăm mâine la 8:00 din Piața Unirii. 🚗',
    timestamp: new Date('2025-01-19T18:00:00Z'),
    isOwn: false,
  },
  {
    id: 'msg-2',
    senderId: 'passenger-1',
    senderName: 'Elena Dumitrescu',
    content: 'Bună! O să fiu acolo la 7:50.',
    timestamp: new Date('2025-01-19T18:05:00Z'),
    isOwn: false,
  },
  {
    id: 'msg-3',
    senderId: 'current-user',
    senderName: 'Eu',
    content: 'Perfect, ne vedem acolo!',
    timestamp: new Date('2025-01-19T18:10:00Z'),
    isOwn: true,
  },
];

export const MOCK_PRIVATE_CHAT: ChatMessage[] = [
  {
    id: 'pmsg-1',
    senderId: 'sender-1',
    senderName: 'Ion Vasilescu',
    content: 'Bună! Pachetul e pregătit, vă aștept la intrarea blocului.',
    timestamp: new Date('2025-01-19T17:00:00Z'),
    isOwn: false,
  },
  {
    id: 'pmsg-2',
    senderId: 'driver-1',
    senderName: 'Andrei',
    content: '📍 Am ajuns',
    timestamp: new Date('2025-01-20T07:45:00Z'),
    isOwn: true,
  },
];

// Suggested price calculation
export function calculateSuggestedPrice(distanceKm: number): number {
  const base = 10;
  const perKm = 0.12;
  return Math.round(base + distanceKm * perKm);
}

// Package price by size and distance
export function calculatePackagePrice(size: 'S' | 'M' | 'L', distanceKm: number): number {
  const multipliers = { S: 0.05, M: 0.09, L: 0.14 };
  const minimums = { S: 10, M: 20, L: 35 };
  return Math.max(minimums[size], Math.round(distanceKm * multipliers[size]));
}

// Distance between two coords (Haversine, rough)
export function distanceBetween(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.latitude * Math.PI) / 180) *
      Math.cos((b.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
