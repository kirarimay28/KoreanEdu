import type { VercelRequest, VercelResponse } from '@vercel/node';

const RTDB = 'https://foryourgoal-7f49e-default-rtdb.firebaseio.com';
const SECRET = process.env.ADMIN_DELETE_SECRET || 'namu2024';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { uid, secret } = req.body as { uid?: string; secret?: string };
  if (secret !== SECRET) return res.status(403).json({ error: 'forbidden' });
  if (!uid) return res.status(400).json({ error: 'uid required' });

  const paths = [
    `app/users/${uid}`,
    `app/live/${uid}`,
    `app/study/${uid}`,
    `app/planner/${uid}`,
  ];

  const results: Record<string, number> = {};
  for (const path of paths) {
    try {
      const r = await fetch(`${RTDB}/${path}.json`, { method: 'DELETE' });
      results[path] = r.status;
    } catch (e) {
      results[path] = -1;
    }
  }

  // Also clean up posts by this uid
  try {
    const postsRes = await fetch(`${RTDB}/app/posts.json`);
    if (postsRes.ok) {
      const posts = await postsRes.json() as Record<string, { uid: string }> | null;
      if (posts) {
        const deletes = Object.entries(posts)
          .filter(([, p]) => p.uid === uid)
          .map(([id]) => fetch(`${RTDB}/app/posts/${id}.json`, { method: 'DELETE' }));
        await Promise.all(deletes);
        results['posts_cleaned'] = deletes.length;
      }
    }
  } catch { /* ignore */ }

  return res.status(200).json({ deleted: uid, results });
}
