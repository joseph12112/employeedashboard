import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: Number, required: true }
});

export default mongoose.model('Match', matchSchema);