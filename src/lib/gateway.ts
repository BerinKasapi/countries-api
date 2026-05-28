// ============================================================
// lib/gateway.ts  –  authentication, quota, and logging
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getKey, updateKey, appendLog } from "./db";
import { v4 as uuidv4 } from "uuid";

export const DAILY_QUOTA = 100; // max requests per API key per day

export interface GatewayContext {
  apiKey: string;
  keyName: string;
  startTime: number;
}

// Today's date as YYYY-MM-DD
function today() {
  return new Date().toISOString().split("T")[0];
}

// Returns a GatewayContext on success, or a NextResponse error to return
export function authenticate(
  req: NextRequest
): GatewayContext | NextResponse {
  const apiKey =
    req.headers.get("x-api-key") ??
    req.nextUrl.searchParams.get("api_key") ??
    "";

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing API key. Pass it as the x-api-key header or ?api_key= query param." },
      { status: 401 }
    );
  }

  const record = getKey(apiKey);
  if (!record) {
    return NextResponse.json(
      { error: "Invalid API key." },
      { status: 401 }
    );
  }

  // Reset daily counter if it's a new day
  if (record.dailyReset !== today()) {
    record.dailyCount = 0;
    record.dailyReset = today();
  }

  if (record.dailyCount >= DAILY_QUOTA) {
    return NextResponse.json(
      {
        error: "Daily quota exceeded.",
        quota: DAILY_QUOTA,
        used: record.dailyCount,
        resetsAt: "midnight UTC",
      },
      { status: 429 }
    );
  }

  // Increment counters
  record.dailyCount += 1;
  record.requestCount += 1;
  updateKey(record);

  return {
    apiKey,
    keyName: record.name,
    startTime: Date.now(),
  };
}

// Call this after building your response to write the log entry
export function logRequest(
  ctx: GatewayContext,
  req: NextRequest,
  statusCode: number,
  cached: boolean
) {
  appendLog({
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    apiKey: ctx.apiKey,
    keyName: ctx.keyName,
    method: req.method,
    path: req.nextUrl.pathname,
    query: req.nextUrl.search,
    statusCode,
    latencyMs: Date.now() - ctx.startTime,
    cached,
  });
}
