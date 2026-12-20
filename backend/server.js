import app, { connectDB } from './app.js';

const port = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set. Cloud auth endpoints will return 503 until configured.');
}

app.listen(port, () => console.log(`SpendWise server listening on http://localhost:${port}`));

if (process.env.MONGODB_URI) {
  connectDB()
    .then(() => console.log('Connected to MongoDB Atlas.'))
    .catch(error => {
      console.warn('Initial MongoDB connection warning:', error.message);
    });
} else {
  console.warn('Warning: MONGODB_URI is not set. Running with Interactive Demo Mode & health check only.');
}
