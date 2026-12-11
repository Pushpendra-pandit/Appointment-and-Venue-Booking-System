import mongoose from 'mongoose';

const venueSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, required: true },
  capacity: { type: Number, required: true },
  pricePerHour: { type: Number, required: true },
  amenities: [String],
  image: String,
  status: { type: String, enum: ['available', 'maintenance'], default: 'available' }
}, { timestamps: true });

export default mongoose.model('Venue', venueSchema);
