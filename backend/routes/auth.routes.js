// Auth Routes — AGRI SMART HUB
const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const supabase = require('../database/supabase');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'agrismarthub_secret_2025';

// ─── BUILT-IN VERIFIED LOCAL STORE (Fallback & High-Speed Auth) ───
const LOCAL_USER_STORE = [
  {
    id: 'F-20240001',
    username: 'naidu',
    email: 'naidusanjay070@gmail.com',
    passwordHash: bcrypt.hashSync('farmer123', 10),
    name: 'Naidu',
    role: 'farmer',
    mobile: '+91 9440112233',
    state: 'Andhra Pradesh',
    farmName: 'Naidu Smart Agri Farm'
  },
  {
    id: 'F-20240002',
    username: 'sanjay',
    email: 'pesikamkalyan44@gmail.com',
    passwordHash: bcrypt.hashSync('farmer123', 10),
    name: 'NAIDU SANJAY KSHATRIYA',
    role: 'farmer',
    mobile: '+91 9440556677',
    state: 'Andhra Pradesh',
    farmName: 'Kshatriya Precision Organic Estate'
  },
  {
    id: 'F-20241001',
    username: 'ramu',
    email: 'ramu@farmer.com',
    passwordHash: bcrypt.hashSync('farmer123', 10),
    name: 'Ramu Kumar',
    role: 'farmer',
    mobile: '+91 9876543210',
    state: 'Tamil Nadu',
    farmName: "Ramu's Green Agro Farm"
  },
  {
    id: 'A-00001',
    username: 'admin',
    email: 'admin@agrismarthub.com',
    passwordHash: bcrypt.hashSync('admin123', 10),
    name: 'Admin User',
    role: 'admin',
    mobile: '+91 9000000001',
    state: 'Delhi'
  },
  {
    id: 'B-20240302',
    username: 'priya',
    email: 'priya@buyer.com',
    passwordHash: bcrypt.hashSync('buyer123', 10),
    name: 'Priya Krishnaswamy',
    role: 'buyer',
    mobile: '+91 9988776655',
    state: 'Karnataka'
  },
  {
    id: 'E-20240801',
    username: 'expert',
    email: 'expert@agri.com',
    passwordHash: bcrypt.hashSync('expert123', 10),
    name: 'Dr. Suresh Patel',
    role: 'expert',
    mobile: '+91 9111111111',
    state: 'Gujarat'
  }
];

// Helper: Issue secure JWT token
function issueToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// ─── POST /api/auth/register ───────────────────────────────────
router.post('/register', [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, email, password, username, mobile = '', state = '', district = '', farmName = '', companyName = '', role = 'farmer' } = req.body;
    const safeRole = ['farmer','buyer','expert','admin','delivery'].includes(role) ? role : 'farmer';
    const cleanUsername = (username || email.split('@')[0]).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');

    console.log(`📝 Register attempt: ${email} (${cleanUsername}) as ${safeRole}`);

    let authUserId = null;
    let token = null;

    // Step 1: Try Supabase Auth (prefer admin.createUser to auto-confirm email)
    try {
      if (supabase && typeof supabase.auth?.admin?.createUser === 'function') {
        const { data: adminData, error: adminErr } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name, username: cleanUsername, role: safeRole, mobile, state, district, farmName, companyName }
        });
        if (!adminErr && adminData?.user) {
          authUserId = adminData.user.id;
          console.log(`✅ Supabase Admin auth user created (auto-confirmed): ${authUserId}`);
        }
      }

      if (!authUserId && supabase && typeof supabase.auth?.signUp === 'function') {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, username: cleanUsername, role: safeRole, mobile, state, district, farmName, companyName }
          }
        });
        if (!authError && authData?.user) {
          authUserId = authData.user.id;
          token = authData.session?.access_token || null;
        }
      }

      // Step 2: Insert profile into public.users table if Supabase is connected
      if (authUserId) {
        await supabase
          .from('users')
          .upsert([{
            id: authUserId,
            email: email,
            username: cleanUsername,
            name: name,
            role: safeRole,
            mobile: mobile || null,
            state: state || null,
            district: district || null,
            farm_name: farmName || null,
            created_at: new Date().toISOString()
          }], { onConflict: 'email' });
      }
    } catch (sbErr) {
      console.warn('⚠️ Supabase registration note (falling back to secure local store):', sbErr.message);
    }

    // Step 3: Local store registration (ensures account is immediately usable offline / in local dev)
    const localId = authUserId || `u_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const existingIdx = LOCAL_USER_STORE.findIndex(u => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === cleanUsername.toLowerCase());

    const newUserRecord = {
      id: localId,
      username: cleanUsername,
      email: email.toLowerCase(),
      passwordHash: hashedPassword,
      name,
      role: safeRole,
      mobile: mobile || '',
      state: state || 'Andhra Pradesh',
      district: district || 'Tirupati',
      farmName: farmName || (safeRole === 'farmer' ? `${name}'s Farm` : ''),
      companyName: companyName || (safeRole === 'buyer' ? `${name} Trading Co` : '')
    };

    if (existingIdx !== -1) {
      LOCAL_USER_STORE[existingIdx] = newUserRecord;
    } else {
      LOCAL_USER_STORE.unshift(newUserRecord);
    }

    if (!token) {
      token = issueToken(newUserRecord);
    }

    const user = {
      id: localId,
      email: email.toLowerCase(),
      username: cleanUsername,
      name: name,
      role: safeRole,
      mobile: mobile || '',
      state: state || 'Andhra Pradesh',
      district: district || 'Tirupati',
      farmName: farmName || (safeRole === 'farmer' ? `${name}'s Farm` : ''),
      companyName: companyName || (safeRole === 'buyer' ? `${name} Trading Co` : '')
    };

    console.log(`✅ User registered successfully: ${email} (${safeRole})`);
    return res.status(201).json({ success: true, token, user });

  } catch (err) {
    console.error('❌ Register route error:', err.message);
    return res.status(500).json({ error: 'Registration error. Please check your details and try again.' });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────
router.post('/login', [
  body('email').notEmpty().trim().withMessage('Username or Email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email: inputIdentifier, password } = req.body;
    const rawInput = (inputIdentifier || '').trim();
    const lowerInput = rawInput.toLowerCase();
    let targetEmail = rawInput;

    console.log(`🔑 Login attempt for: ${rawInput}`);

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'AGRI SMART HUB App';

    // 1. Check local/demo store first for instant, rock-solid matching
    const matchedLocal = LOCAL_USER_STORE.find(u =>
      u.email.toLowerCase() === lowerInput ||
      u.username.toLowerCase() === lowerInput
    );

    if (matchedLocal) {
      const isPasswordValid = bcrypt.compareSync(password, matchedLocal.passwordHash) ||
        (matchedLocal.password && password === matchedLocal.password);

      if (isPasswordValid) {
        const token = issueToken(matchedLocal);
        const user = {
          id: matchedLocal.id,
          email: matchedLocal.email,
          username: matchedLocal.username,
          name: matchedLocal.name,
          role: matchedLocal.role,
          state: matchedLocal.state || 'Andhra Pradesh',
          district: matchedLocal.district || 'Tirupati',
          mobile: matchedLocal.mobile || '',
          farmName: matchedLocal.farmName || '',
          last_login_at: new Date().toISOString()
        };
        console.log(`✅ Local store login success: ${user.email} (${user.role})`);
        return res.json({ success: true, token, user });
      } else {
        return res.status(401).json({ error: 'Incorrect password for this account.' });
      }
    }

    // 2. Try Supabase Auth if Supabase is connected
    try {
      if (supabase && typeof supabase.from === 'function') {
        if (!targetEmail.includes('@')) {
          const { data: userByUsername } = await supabase
            .from('users')
            .select('*')
            .ilike('username', targetEmail)
            .limit(1);

          if (userByUsername && userByUsername.length > 0) {
            targetEmail = userByUsername[0].email;
          }
        }

        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: targetEmail,
          password
        });

        if (!authError && authData?.user && authData?.session) {
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', authData.user.id)
            .maybeSingle();

          const user = {
            id: authData.user.id,
            email: authData.user.email,
            username: profile?.username || authData.user.email.split('@')[0],
            name: profile?.name || authData.user.user_metadata?.name || 'User',
            role: profile?.role || authData.user.user_metadata?.role || 'farmer',
            state: profile?.state || '',
            mobile: profile?.mobile || '',
            last_login_at: new Date().toISOString()
          };

          return res.json({
            success: true,
            token: authData.session.access_token,
            user
          });
        }
      }
    } catch (sbErr) {
      console.warn('⚠️ Supabase login note:', sbErr.message);
    }

    return res.status(401).json({ error: 'Invalid email/username or password.' });

  } catch (err) {
    console.error('❌ Login route error:', err.message);
    return res.status(500).json({ error: 'Server authentication error. Please try again.' });
  }
});

// ─── POST /api/auth/google-sync ────────────────────────────────
router.post('/google-sync', async (req, res) => {
  try {
    const {
      id,
      email,
      username,
      name,
      role = 'farmer',
      mobile = '',
      state = 'Andhra Pradesh',
      district = 'Tirupati',
      farmName = '',
      companyName = ''
    } = req.body;

    if (!email || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Valid Google email is required' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const safeRole = ['farmer', 'buyer', 'expert', 'admin', 'delivery'].includes(role) ? role : 'farmer';
    const cleanUsername = (username || cleanEmail.split('@')[0]).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const cleanName = (name || cleanUsername).trim();
    const now = new Date().toISOString();
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'AGRI SMART HUB App';

    const existingIdx = LOCAL_USER_STORE.findIndex(
      u => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername
    );
    const localId = (existingIdx !== -1 ? LOCAL_USER_STORE[existingIdx].id : null) ||
      id ||
      `G-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    const userRecord = {
      id: localId,
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: existingIdx !== -1 ? LOCAL_USER_STORE[existingIdx].passwordHash : bcrypt.hashSync(`google_oauth_${localId}`, 10),
      name: cleanName,
      role: safeRole,
      auth_provider: 'google',
      mobile: mobile || '+91 9440199999',
      state: state || 'Andhra Pradesh',
      district: district || 'Tirupati',
      farmName: farmName || (safeRole === 'farmer' ? `${cleanName}'s Farm` : ''),
      companyName: companyName || (safeRole === 'buyer' ? `${cleanName} Trading Co` : ''),
      verified: true,
      last_login_at: now
    };

    if (existingIdx !== -1) {
      LOCAL_USER_STORE[existingIdx] = userRecord;
    } else {
      LOCAL_USER_STORE.unshift(userRecord);
    }

    console.log(`🌐 Google Auth Sync: ${cleanEmail} (${localId}) as ${safeRole}`);

    // Non-fatal Supabase DB + audit log sync (only if UUID-compatible and reachable)
    let supabaseSynced = false;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(localId));
    try {
      if (supabase && typeof supabase.from === 'function' && isUuid) {
        const { error: dbError } = await supabase
          .from('users')
          .upsert([{
            id: localId,
            username: cleanUsername,
            email: cleanEmail,
            name: cleanName,
            role: safeRole,
            mobile: mobile || null,
            state: state || null,
            district: district || null,
            farm_name: userRecord.farmName || null,
            is_active: true,
            last_login_at: now
          }], { onConflict: 'email' });

        if (!dbError) {
          supabaseSynced = true;
          await supabase.from('auth_logs').insert([{
            user_id: localId,
            username: cleanUsername,
            email: cleanEmail,
            role: safeRole,
            phone_number: mobile || null,
            login_status: 'SUCCESS',
            ip_address: ip,
            user_agent: userAgent,
            details: { method: 'google_oauth', login_time: now }
          }]).catch(() => {});
        }
      }
    } catch (sbErr) {
      console.warn('⚠️ Google Supabase sync notice (local auth succeeded):', sbErr.message);
    }

    const token = issueToken(userRecord);
    const { passwordHash, ...safeUser } = userRecord;
    return res.json({
      success: true,
      token,
      user: safeUser,
      supabaseSynced,
      message: 'Google profile authenticated and synced'
    });
  } catch (err) {
    console.error('❌ Google sync endpoint crash:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/auth/send-otp ───────────────────────────────────
router.post('/send-otp', async (req, res) => {
  const { mobile } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000);
  res.json({ success: true, message: `OTP sent to ${mobile}`, otp: process.env.NODE_ENV !== 'production' ? otp : undefined });
});

// ─── POST /api/auth/verify-otp ────────────────────────────────
router.post('/verify-otp', async (req, res) => {
  const { mobile } = req.body;
  const token = jwt.sign({ mobile, role: 'farmer' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, token });
});

// ─── POST /api/auth/forgot-password ───────────────────────────
router.post('/forgot-password', async (req, res) => {
  const { email, redirectTo } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email address is required' });
  }

  const baseFrontendUrl = process.env.FRONTEND_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5000';
  const redirectUrl = redirectTo || `${baseFrontendUrl}/index.html#reset-password`;

  console.log(`🔑 Reset password requested for: ${email} -> Redirect: ${redirectUrl}`);

  // 1. Try standard Supabase reset email first
  const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  });

  if (!resetErr) {
    return res.json({ success: true, message: 'Password reset link sent to your email! Check your inbox.' });
  }

  console.warn('⚠️ Standard resetPasswordForEmail rate limited or failed:', resetErr.message);

  // 2. Fallback: Use Admin API (Service Role Key) to bypass email rate limit
  try {
    const { data: adminData, error: adminErr } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { redirectTo: redirectUrl }
    });

    if (adminErr) {
      console.error('❌ Admin generateLink error:', adminErr.message);
      return res.status(400).json({ error: resetErr.message || adminErr.message });
    }

    const actionLink = adminData.properties?.action_link;
    console.log('✅ Admin recovery link generated (rate limit bypassed successfully):', actionLink);

    // Send via custom SMTP if configured
    if (process.env.SMTP_USER && process.env.SMTP_PASS && !process.env.SMTP_USER.includes('your.email')) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'AGRI SMART HUB <noreply@agrismarthub.com>',
          to: email,
          subject: 'Reset Your Password — AGRI SMART HUB',
          html: `<p>Hello,</p><p>Click the link below to reset your password for AGRI SMART HUB:</p><p><a href="${actionLink}"><strong>Reset Password Now</strong></a></p>`
        });
        return res.json({ success: true, message: 'Password reset email sent successfully via SMTP!' });
      } catch (mailErr) {
        console.error('❌ SMTP send error:', mailErr.message);
      }
    }

    // Return direct action link to frontend to bypass email delivery delay/limits
    return res.json({
      success: true,
      message: 'Password reset link generated! Redirecting...',
      resetLink: actionLink
    });

  } catch (err) {
    console.error('❌ Admin fallback crash:', err.message);
    return res.status(400).json({ error: resetErr ? resetErr.message : err.message });
  }
});

// ─── POST /api/auth/reset-password ───────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { newPassword, token } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    let result;
    if (token) {
      result = await supabase.auth.updateUser({ password: newPassword }, { access_token: token });
    } else {
      result = await supabase.auth.updateUser({ password: newPassword });
    }

    if (result.error) {
      console.error('❌ Reset password update error:', result.error.message);
      return res.status(400).json({ error: result.error.message });
    }

    return res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    console.error('❌ Reset password endpoint crash:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────
router.get('/me', require('../middleware/auth.middleware'), (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;

