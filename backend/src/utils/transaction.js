const mongoose = require('mongoose');

const isUnsupportedTransactionError = (error) => {
  const message = String(error?.message || '');
  return (
    message.includes('Transaction numbers are only allowed on a replica set member or mongos') ||
    message.includes('replica set') ||
    message.includes('NoSuchTransaction')
  );
};

const runInTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    try {
      session.startTransaction();
      const result = await work(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction().catch(() => {});
      if (isUnsupportedTransactionError(error)) {
        // Fallback for standalone MongoDB during local development.
        return work(null);
      }
      throw error;
    }
  } finally {
    session.endSession();
  }
};

module.exports = {
  runInTransaction,
};

