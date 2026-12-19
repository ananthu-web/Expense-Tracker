// Called by the Vercel cron (see vercel.json) every morning to wake the sleeping
// Render backend before anyone opens the app. Runs on Vercel's server, not in the browser.
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // a cold start on Render takes ~50s

const BACKEND = process.env.NEXT_PUBLIC_API_URL || 'https://expense-tracker-w76k.onrender.com';

export async function GET() {
  try {
    const res = await fetch(`${BACKEND}/ping`, { cache: 'no-store', signal: AbortSignal.timeout(55_000) });
    return Response.json({ awake: res.ok, status: res.status });
  } catch {
    // Render starts waking as soon as it gets the request, even if we time out here.
    return Response.json({ awake: false });
  }
}
