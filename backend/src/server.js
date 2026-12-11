import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Venue from './models/Venue.js';
import Booking from './models/Booking.js';
import auth from './middleware/auth.js';

const app = express();
app.use(cors());
app.use(express.json());

const venues = [
  { _id: 'v1', name: 'Grand Conference Hall', location: 'Downtown Business Center', type: 'Conference', capacity: 120, pricePerHour: 250, amenities: ['Projector', 'Wi-Fi', 'Catering'], status: 'available', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80' },
  { _id: 'v2', name: 'The Garden Suite', location: 'Riverside Gardens', type: 'Event Hall', capacity: 80, pricePerHour: 180, amenities: ['Garden View', 'Sound System', 'Parking'], status: 'available', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80' },
  { _id: 'v3', name: 'Executive Boardroom', location: 'West Tower, 18th Floor', type: 'Meeting Room', capacity: 16, pricePerHour: 95, amenities: ['Video Conferencing', 'Whiteboard', 'Coffee'], status: 'available', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80' }
];

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: passwordHash });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

app.get('/api/venues', async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json(venues);
  res.json(await Venue.find());
});

app.post('/api/bookings', auth, async (req, res) => {
  const { venue, date, startTime, endTime, purpose } = req.body;
  if (endTime <= startTime) return res.status(400).json({ message: 'End time must be after start time' });
  const conflict = await Booking.findOne({ venue, date, status: { $ne: 'cancelled' }, startTime: { $lt: endTime }, endTime: { $gt: startTime } });
  if (conflict) return res.status(409).json({ message: 'This venue is already booked for the selected time' });
  const venueRecord = mongoose.connection.readyState === 1 ? await Venue.findById(venue) : venues.find(v => v._id === venue);
  if (!venueRecord) return res.status(404).json({ message: 'Venue not found' });
  const hours = (Number(endTime.slice(0, 2)) + Number(endTime.slice(3)) / 60) - (Number(startTime.slice(0, 2)) + Number(startTime.slice(3)) / 60);
  const booking = mongoose.connection.readyState === 1
    ? await Booking.create({ customer: req.user.id, venue, date, startTime, endTime, purpose, total: Math.round(hours * venueRecord.pricePerHour) })
    : { _id: Date.now().toString(), venue, date, startTime, endTime, purpose, status: 'confirmed', total: Math.round(hours * venueRecord.pricePerHour) };
  res.status(201).json(booking);
});

app.get('/api/bookings/my', auth, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json([]);
  res.json(await Booking.find({ customer: req.user.id }).populate('venue').sort({ date: -1 }));
});

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/appointment_booking')
  .then(() => console.log('MongoDB connected'))
  .catch(() => console.warn('MongoDB unavailable — demo mode active'));
app.listen(port, () => console.log(`Appointment & Venue API running on http://localhost:${port}`));
