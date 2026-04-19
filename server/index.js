// server/index.js

require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;
const connectDB = require('./connection/connectdb');
const routes = require('./router/route');
const cors = require('cors');

// --- NEW: Detailed CORS Configuration ---
// This explicitly tells the server to accept requests from your frontend.
const corsOptions = {
  origin: 'http://localhost:3000', // The origin of your frontend app
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Allow all common methods
  credentials: true, // Allow cookies to be sent
  optionsSuccessStatus: 204 // For preflight requests
};

// --- UPDATED: Use the new CORS options ---
app.use(cors(corsOptions));
app.use(express.json());

// --- The rest of your code remains the same ---

app.get('/', async (req, res) => {
  res.status(200).json("This server is working please proceed");
});

app.use('/', routes);

const start = async () => {
  try {
    await connectDB(process.env.MONGODB_URL);
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
};

start();