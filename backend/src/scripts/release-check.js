require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');

const requiredEnv = ['MONGODB_URI', 'JWT_SECRET', 'JWT_EXPIRE'];

const checkEnv = () => {
  const missing = requiredEnv.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};

const checkDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pos_system';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.db.admin().ping();
};

const run = async () => {
  checkEnv();
  await checkDatabase();

  console.log(
    JSON.stringify({
      ok: true,
      message: 'release readiness check passed',
      nodeEnv: process.env.NODE_ENV || 'development',
    })
  );
};

run()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(
      JSON.stringify({
        ok: false,
        message: 'release readiness check failed',
        error: error.message,
      })
    );
    await mongoose.disconnect();
    process.exit(1);
  });
