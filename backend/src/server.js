import app from './app.js';
import { connectDB } from './config/db.js';
import './config/env.js';
import dotenv from 'dotenv';

dotenv.config();

console.log('Mongo URI Loaded:', process.env.MONGODB_URI ? 'YES' : 'NO');
console.log('JWT Secret Loaded:', process.env.JWT_SECRET ? 'YES' : 'NO');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Amazon ReLife API listening on port ${PORT}`);
    });
  })
  .catch(() => {
    process.exit(1);
  });
