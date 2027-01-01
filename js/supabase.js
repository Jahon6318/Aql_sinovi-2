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
      `${SUPABASE_URL}/rest/v1/leaderboard?select=name,xp&order=xp.desc&limit=${limit}`,
      { headers }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function upsertScore(name, xp) {
  if (!name || xp == null) return;
  try {
    // Check if player exists
    const check = await fetch(
      `${SUPABASE_URL}/rest/v1/leaderboard?name=eq.${encodeURIComponent(name)}&select=id,xp`,
      { headers }
    );
    const existing = await check.json();

    if (existing && existing.length > 0) {
      // Update only if new XP is higher
      if (xp > (existing[0].xp || 0)) {
        await fetch(
          `${SUPABASE_URL}/rest/v1/leaderboard?id=eq.${existing[0].id}`,
          {
            method: 'PATCH',
            headers,
            body: JSON.stringify({ xp }),
          }
        );
      }
    } else {
      // Insert new
      await fetch(`${SUPABASE_URL}/rest/v1/leaderboard`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, xp }),
      });
    }
  } catch (e) {
    console.warn('Leaderboard update failed', e);
  }
}
