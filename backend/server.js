import app, { connectDB } from './app.js';

const port = Number(process.env.PORT) || 5000;

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw new Error('MONGODB_URI and JWT_SECRET must be set in backend/.env.');
}

app.listen(port, () => console.log(`SpendWise API listening on http://localhost:${port}`));

connectDB()
  .then(() => console.log('Connected to MongoDB Atlas.'))
  .catch(error => {
    console.warn('Initial MongoDB connection warning:', error.message);
  });
