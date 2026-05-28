// GET /api/me
// Returns the authenticated key's info and usage stats

import { NextRequest, NextResponse } from "next/server";
import { authenticate, logRequest, DAILY_QUOTA } from "@/lib/gateway";
import { getKey, getLogsByKey } from "@/lib/db";

export async function GET(req: NextRequest) {
  const ctx = authenticate(req);
  if (ctx instanceof NextResponse) return ctx;

  const record = getKey(ctx.apiKey)!;
  const myLogs = getLogsByKey(ctx.apiKey).slice(0, 10);

  const response = NextResponse.json({
    name: record.name,
    email: record.email,
    apiKey: record.key,
    memberSince: record.createdAt,
    usage: {
      totalRequests: record.requestCount,
      todayRequests: record.dailyCount,
      dailyQuota: DAILY_QUOTA,
      remainingToday: Math.max(0, DAILY_QUOTA - record.dailyCount),
    },
    recentRequests: myLogs,
  });

  logRequest(ctx, req, 200, false);
  return response;
}
