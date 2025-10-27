import 'dotenv/config'; // Load environment variables from .env
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
// Assuming you have this router structure
import matchesRouter from './routes/matches.js'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// --- CRITICAL CHECK FOR MONGODB URI ---
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("FATAL ERROR: MONGODB_URI is not defined in the environment variables (e.g., your .env file).");
  console.error("Please ensure you have a MONGODB_URI=<your_connection_string> entry in your .env file.");
  // Exit the process immediately if the required variable is missing
  process.exit(1); 
}
// -------------------------------------


// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
console.log('Attempting to connect to MongoDB...');
// The mongoUri variable is guaranteed to be a non-empty string here.
mongoose.connect(mongoUri)
  .then(() => console.log('Connected to MongoDB successfully'))
  .catch(err => {
    // This catch handles connection errors (e.g., network issues, authentication failures)
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Please check your network connection and that the URI/credentials are correct.');
    process.exit(1);
  });

// Routes
app.use('/api/matches', matchesRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server!' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  console.log(`Local URI: http://localhost:${port}`);
});
