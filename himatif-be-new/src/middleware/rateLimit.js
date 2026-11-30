const stores = new Map();

const getKey = (req, prefix) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  return `${prefix}:${ip}`;
};

const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of stores.entries()) {
    if (entry.resetAt <= now) stores.delete(key);
  }
}, 60 * 1000);
if (typeof cleanup.unref === 'function') cleanup.unref();

function rateLimit({ windowMs = 10 * 60 * 1000, max = 5, name = 'default', message } = {}) {
  return (req, res, next) => {
    const key = getKey(req, name);
    const now = Date.now();
    const entry = stores.get(key);

    if (!entry || entry.resetAt <= now) {
      stores.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        statusCode: 429,
        message:
          message ||
          `Terlalu banyak kiriman dari perangkat ini. Coba lagi dalam ${Math.ceil(retryAfter / 60)} menit.`,
      });
    }

    return next();
  };
}

module.exports = { rateLimit };
