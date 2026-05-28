// GET /api/countries/[id]
// Returns a single country by its numeric ID

import { NextRequest, NextResponse } from "next/server";
import { authenticate, logRequest } from "@/lib/gateway";
import { cacheGet, cacheSet } from "@/lib/cache";
import countriesData from "../../../../../data/countries.json";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const ctx = authenticate(req);
  if (ctx instanceof NextResponse) return ctx;

  const id = parseInt(params.id, 10);
  if (isNaN(id)) {
    logRequest(ctx, req, 400, false);
    return NextResponse.json({ error: "ID must be a number." }, { status: 400 });
  }

  const cacheKey = `country:${id}`;
  const cached = cacheGet(cacheKey);
  if (cached) {
    logRequest(ctx, req, 200, true);
    return NextResponse.json(cached, { headers: { "X-Cache": "HIT" } });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const country = (countriesData as any[]).find((c) => c.id === id);
  if (!country) {
    logRequest(ctx, req, 404, false);
    return NextResponse.json({ error: `Country with ID ${id} not found.` }, { status: 404 });
  }

  cacheSet(cacheKey, country, 300_000); // cache individual countries for 5 min
  logRequest(ctx, req, 200, false);
  return NextResponse.json(country, { headers: { "X-Cache": "MISS" } });
}
