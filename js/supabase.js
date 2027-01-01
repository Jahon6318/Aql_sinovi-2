// Supabase client for real leaderboard

const SUPABASE_URL = 'https://dnzxxtvxhvmgystaydtdc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_cXWFP0P-C9q53-lpx3bBwA_nVmwrQRk';

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation',
};

export async function fetchLeaderboard(limit = 20) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/leaderboard?select=name,xp,telegram_id,username&order=xp.desc&limit=${limit}`,
      { headers }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function upsertScore(name, xp, telegramId = null, username = null) {
  if (!name || xp == null) return;
  try {
    const check = await fetch(
      `${SUPABASE_URL}/rest/v1/leaderboard?name=eq.${encodeURIComponent(name)}&select=id,xp`,
      { headers }
    );
    const existing = await check.json();

    const payload = { xp };
    if (telegramId) payload.telegram_id = telegramId;
    if (username) payload.username = username;

    if (existing && existing.length > 0) {
      if (xp > (existing[0].xp || 0) || telegramId) {
        await fetch(
          `${SUPABASE_URL}/rest/v1/leaderboard?id=eq.${existing[0].id}`,
          {
            method: 'PATCH',
            headers,
            body: JSON.stringify(payload),
          }
        );
      }
    } else {
      await fetch(`${SUPABASE_URL}/rest/v1/leaderboard`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, ...payload }),
      });
    }
  } catch (e) {
    console.warn('Leaderboard update failed', e);
  }
}
