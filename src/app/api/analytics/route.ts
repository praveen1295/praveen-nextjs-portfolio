import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Visit from '@/models/Visit';

function parseUserAgent(ua: string): {
  device: 'Desktop' | 'Mobile' | 'Tablet';
  browser: string;
  os: string;
} {
  const lower = ua.toLowerCase();
  const device: 'Desktop' | 'Mobile' | 'Tablet' = /ipad|tablet/.test(lower)
    ? 'Tablet'
    : /mobile|iphone|android/.test(lower)
    ? 'Mobile'
    : 'Desktop';

  let browser = 'Other';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';

  let os = 'Other';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('iphone') || lower.includes('ipad')) os = 'iOS';
  else if (lower.includes('linux')) os = 'Linux';

  return { device, browser, os };
}

function normalizeSource(referrer: string): string {
  if (!referrer) return 'Direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '').toLowerCase();
    if (host.includes('linkedin')) return 'LinkedIn';
    if (host.includes('github')) return 'GitHub';
    if (host.includes('google')) return 'Google';
    if (host.includes('vercel.app')) return 'Vercel / Direct';
    return host;
  } catch {
    return 'Direct';
  }
}

// POST /api/analytics — Log a portfolio visit
export async function POST(req: NextRequest) {
  try {
    const conn = await connectDB();
    if (!conn) return NextResponse.json({ success: false }, { status: 200 });

    const body = (await req.json()) as {
      visitorId?: string;
      path?: string;
      referrer?: string;
    };

    const ua = req.headers.get('user-agent') || '';
    const { device, browser, os } = parseUserAgent(ua);

    const country = decodeURIComponent(req.headers.get('x-vercel-ip-country') || 'Local');
    const region = decodeURIComponent(req.headers.get('x-vercel-ip-country-region') || '');
    const city = decodeURIComponent(req.headers.get('x-vercel-ip-city') || 'Local');
    const referrer = body.referrer || '';

    await Visit.create({
      visitorId: body.visitorId || 'anonymous',
      path: body.path || '/',
      referrer,
      sourceLabel: normalizeSource(referrer),
      country,
      region,
      city,
      device,
      browser,
      os,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

// GET /api/analytics — Admin summary & recent visits
export async function GET(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalViews, uniqueIds, todayViews, recentVisits, topReferrers, topLocations, deviceBreakdown] =
      await Promise.all([
        Visit.countDocuments({}),
        Visit.distinct('visitorId'),
        Visit.countDocuments({ createdAt: { $gte: startOfToday } }),
        Visit.find({}).sort({ createdAt: -1 }).limit(30).lean(),
        Visit.aggregate([
          { $group: { _id: '$sourceLabel', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ]),
        Visit.aggregate([
          { $group: { _id: { city: '$city', country: '$country' }, count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ]),
        Visit.aggregate([
          { $group: { _id: '$device', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    return NextResponse.json({
      success: true,
      summary: {
        totalViews,
        uniqueVisitors: uniqueIds.length,
        todayViews,
      },
      topReferrers,
      topLocations,
      deviceBreakdown,
      recentVisits,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
