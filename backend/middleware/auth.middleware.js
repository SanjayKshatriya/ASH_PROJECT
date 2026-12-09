// ============================================================
// Auth Middleware — AgroSmartHub 3.0
// Verifies Supabase JWT tokens issued by Supabase Auth
// with robust fallback to local JWT verification
// ============================================================

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const jwt = require('jsonwebtoken');
const supabase = require('../database/supabase');

const JWT_SECRET = process.env.JWT_SECRET || 'agrismarthub_secret_2025';

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 1. Try Supabase Auth token verification first
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        req.user = {
          id:    user.id,
          email: user.email,
          role:  user.user_metadata?.role || 'farmer',
          name:  user.user_metadata?.name || 'User'
        };
        return next();
      }
    } catch (_) {}

    // 2. Fallback: Verify token using backend JWT_SECRET
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded) {
        req.user = {
          id: decoded.id || decoded.userId || 'u_' + (decoded.email || 'user'),
          email: decoded.email || decoded.mobile || 'user@agrismarthub.com',
          role: decoded.role || 'farmer',
          name: decoded.name || 'User'
        };
        return next();
      }
    } catch (_) {}

    return res.status(401).json({ error: 'Invalid or expired token' });
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(401).json({ error: 'Authentication failed' });
  }
};
