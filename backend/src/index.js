require('dotenv').config();

const connectDB = require('./config/database');
const app = require('./app');

connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\nServer running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}\n`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`\nPort ${PORT} is already in use. Please free the port or set PORT in your .env file.`);
    process.exit(1);
  }

  console.error('Server error:', err);
  process.exit(1);
});
