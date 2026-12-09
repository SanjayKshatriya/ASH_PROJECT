// ============================================================
// AgroSmartHub 3.0 — Browser-side Supabase Client
// ============================================================
// Uses the ANON/PUBLIC key — safe to expose in frontend code.
// Service Role key must NEVER be used in the browser.
//
// This script fetches the Supabase URL and anon key from the
// backend's /api/supabase-config endpoint, then creates the
// client. If the backend is down, it falls back to values
// baked in at build time (see FALLBACK_ constants below).
// ============================================================

(function() {
  'use strict';

  // ── Fallback values (filled from your .env, safe to commit) ─
  // Replace these with your actual values from Supabase Dashboard:
  // Settings → API → Project URL + anon/public key
  const FALLBACK_URL     = 'https://mekkljheshjekexwpnso.supabase.co';
  const FALLBACK_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1la2tsamhlc2hqZWtleHdwbnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1NzkwMDYsImV4cCI6MjA5OTE1NTAwNn0.Get9ubjdWljwue76eKSZrK5PTJO5LJ_zH_H7EBrdxC8'; // paste your anon key (eyJ...) here

  // ── Render Cloud & Dynamic Backend URL Resolver ─────────────
  const DEFAULT_RENDER_URL = 'https://agrismarthub.onrender.com';
  window.DEFAULT_RENDER_URL = DEFAULT_RENDER_URL;

  function resolveAshBackendUrl() {
    try {
      const custom = localStorage.getItem('ash_render_url') || localStorage.getItem('ash_backend_url');
      if (custom && /^https?:\/\//i.test(custom)) return custom.replace(/\/+$/, '');
    } catch (_) {}

    const loc = window.location;
    if (loc.protocol === 'file:' || loc.hostname === 'appassets.androidplatform.net') {
      return DEFAULT_RENDER_URL;
    }
    if (loc.protocol === 'https:' || loc.hostname.endsWith('.onrender.com') || loc.port === '' || loc.port === '5000' || loc.port === '10000') {
      return loc.origin;
    }
    return `${loc.protocol}//${loc.hostname}:5000`;
  }
  window.resolveAshBackendUrl = resolveAshBackendUrl;
  window.BACKEND_URL = window.BACKEND_URL || resolveAshBackendUrl();

  /**
   * Initialize the Supabase browser client.
   * Sets window.supabaseClient for use by auth.js, iot.js, etc.
   */
  async function initSupabaseClient() {
    let supabaseUrl  = FALLBACK_URL;
    let supabaseAnon = FALLBACK_ANON_KEY;

    // Try to fetch config from backend (non-blocking)
    try {
      const backendUrl = resolveAshBackendUrl();
      const res = await fetch(`${backendUrl}/api/supabase-config`, {
        signal: AbortSignal.timeout(2000)
      });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg.url)            supabaseUrl  = cfg.url;
        // Note: backend only confirms validity, anon key comes from FALLBACK
        // (the backend doesn't expose the key for security — you set it above)
      }
    } catch (_) {
      // Backend not running — use fallback values (still works for direct Supabase auth)
    }

    // Check if supabase-js is loaded (via CDN script tag)
    if (typeof window.supabase === 'undefined') {
      console.error('❌ supabase-js library not loaded. Add the CDN script tag before supabase-client.js');
      return;
    }

    if (!supabaseAnon || !supabaseAnon.startsWith('eyJ')) {
      console.warn('⚠️  supabase-client.js: FALLBACK_ANON_KEY is not set.');
      console.warn('   Direct browser → Supabase login will not work.');
      console.warn('   Open js/supabase-client.js and paste your anon key on line 20.');
      window.supabaseClient = null;
      return;
    }

    window.SUPABASE_PUBLIC_CONFIG = { url: supabaseUrl, anonKey: supabaseAnon };

    try {
      window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseAnon, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          storageKey: 'ash_supabase_session',
        },
        realtime: {
          params: { eventsPerSecond: 10 }
        }
      });

      console.log('✅ Supabase browser client initialized:', supabaseUrl);

      // Listen for auth state changes (Google OAuth, Email Sign-in, Password Recovery)
      window.supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          if (typeof showResetPasswordForm === 'function') {
            showResetPasswordForm();
          }
        } else if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') && session?.user) {
          localStorage.setItem('ash_token', session.access_token);
          const u = session.user;
          const meta = u.user_metadata || {};
          const name = meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'Google User');
          let pendingRole = '';
          try {
            pendingRole = localStorage.getItem('ash_pending_google_role') || '';
            if (pendingRole) localStorage.removeItem('ash_pending_google_role');
          } catch (_) {}
          const role = meta.role || pendingRole || 'farmer';
          const provider = (u.app_metadata && u.app_metadata.provider) || 'google';
          
          // Auto-sync Google / OAuth user profile to Supabase database
          try {
            const { error: upsertErr } = await window.supabaseClient.from('users').upsert([{
              id: u.id,
              email: u.email,
              name: name,
              role: role,
              is_active: true
            }], { onConflict: 'id' });

            if (!upsertErr) {
              console.log('✅ Google/Supabase user profile synced to database:', u.email);
            }
          } catch (syncErr) {
            console.warn('Database profile sync notice:', syncErr.message);
          }

          const cleanUsername = (u.email ? u.email.split('@')[0] : 'user').toLowerCase().replace(/[^a-z0-9_]/g, '_');
          const formattedUser = {
            id: u.id,
            email: u.email || '',
            username: cleanUsername,
            name: name,
            role: role,
            auth_provider: provider,
            mobile: meta.mobile || '+91 9440199999',
            state: meta.state || 'Andhra Pradesh',
            district: meta.district || '',
            farmName: role === 'farmer' ? `${name}'s Farm` : '',
            companyName: role === 'buyer' ? `${name} Trading Co` : '',
            avatar: meta.avatar_url || name.substring(0, 2).toUpperCase(),
            avatarColor: role === 'buyer' ? '#38bdf8' : role === 'expert' ? '#60a5fa' : '#ef4444',
            certCount: role === 'farmer' ? 1 : 0,
            totalSales: 0,
            verified: true,
            last_login_at: new Date().toISOString()
          };

          if (typeof Session !== 'undefined') Session.set('user', formattedUser);
          else localStorage.setItem('ash_user', JSON.stringify(formattedUser));

          // Save to saved Google accounts & custom users registry
          try {
            let saved = JSON.parse(localStorage.getItem('ash_google_accounts') || '[]');
            saved = saved.filter(a => a.email !== formattedUser.email);
            saved.unshift(formattedUser);
            if (saved.length > 5) saved = saved.slice(0, 5);
            localStorage.setItem('ash_google_accounts', JSON.stringify(saved));

            const customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
            customUsers[cleanUsername] = formattedUser;
            if (formattedUser.email) customUsers[formattedUser.email] = formattedUser;
            localStorage.setItem('ash_custom_users', JSON.stringify(customUsers));
          } catch (_) {}

          // Sync with Express backend (/api/auth/google-sync) in background
          try {
            const backendUrl = (typeof window.resolveAshBackendUrl === 'function' ? window.resolveAshBackendUrl() : (window.BACKEND_URL || DEFAULT_RENDER_URL));
            fetch(`${backendUrl}/api/auth/google-sync`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formattedUser),
              signal: AbortSignal.timeout(2500)
            }).then(r => r.json()).then(data => {
              if (data?.token) localStorage.setItem('ash_token', data.token);
            }).catch(() => {});
          } catch (_) {}

          if (event === 'SIGNED_IN') {
            if (typeof loginSuccess === 'function') {
              loginSuccess(formattedUser);
            } else if (typeof bootApp === 'function') {
              if (typeof currentUser !== 'undefined') currentUser = formattedUser;
              bootApp();
            }
          }
        }
      });

      // Restore existing session if present
      const { data: { session } } = await window.supabaseClient.auth.getSession();
      if (session) {
        localStorage.setItem('ash_token', session.access_token);
        console.log('✅ Supabase session active for:', session.user.email);
      }

    } catch (err) {
      console.error('❌ Failed to initialize Supabase client:', err.message);
      window.supabaseClient = null;
    }
  }

  // Initialize immediately
  window.supabaseClientReady = initSupabaseClient();

})();
