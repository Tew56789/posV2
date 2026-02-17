const isProd = process.env.NODE_ENV === 'production';

const serializeError = (error) => {
  if (!error) return null;
  return {
    name: error.name,
    message: error.message,
    stack: isProd ? undefined : error.stack,
    code: error.code,
  };
};

const log = (level, message, meta = {}) => {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };

  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
    return;
  }
  console.log(line);
};

const logger = {
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, error, meta = {}) =>
    log('error', message, { ...meta, error: serializeError(error) }),
};

module.exports = logger;
