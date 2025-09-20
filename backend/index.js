const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors'); // Import cors

dotenv.config(); // Re-enable dotenv.config()

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS to allow requests from your frontend
app.use(cors({
  origin: '*', // Temporarily allow all origins
  credentials: true,
}));

app.use(express.json());
app.use(require('./middleware/logger')); // Add the transaction logger middleware

app.get('/', (req, res) => {
  res.send('Backend API is running...');
});

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/investments', require('./routes/investments'));
app.use('/api/logs', require('./routes/logs'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
