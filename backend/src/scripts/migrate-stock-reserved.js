require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');

const StockTransfer = require('../models/StockTransfer');

const run = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pos_system';
  await mongoose.connect(uri);

  const result = await StockTransfer.updateMany(
    { stock_reserved: { $exists: false } },
    { $set: { stock_reserved: false } }
  );

  console.log(
    JSON.stringify({
      ok: true,
      message: 'stock_reserved migration completed',
      matched: result.matchedCount ?? result.n ?? 0,
      modified: result.modifiedCount ?? result.nModified ?? 0,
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
        message: 'stock_reserved migration failed',
        error: error.message,
      })
    );
    await mongoose.disconnect();
    process.exit(1);
  });
