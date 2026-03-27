// Protect HR routes — redirect to login if no session
function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  res.redirect('/hr/login');
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.user && req.session.user.role === 'admin') return next();
  res.status(403).json({ error: 'Admin access required' });
}

module.exports = { requireAuth, requireAdmin };
