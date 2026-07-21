export function notFound(req, res) { res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }); }
export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err?.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  return res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
}
