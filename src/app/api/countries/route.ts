// GET /api/countries
//
// Query params:
//   page      – page number (default 1)
//   limit     – results per page (default 10, max 50)
//   region    – filter by region (Africa, Americas, Asia, Europe, Oceania)
//   search    – search by country name
//   sort      – field to sort by (name, population, area) default: name
//   order     – asc | desc (default: asc)
//   api_key   – alternative to x-api-key header

import { NextRequest, NextResponse } from "next/server";
import { authenticate, logRequest } from "@/lib/gateway";
import { cacheGet, cacheSet } from "@/lib/cache";
import countriesData from "../../../../data/countries.json";

interface Country {
  id: number;
  name: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  area: number;
  currency: string;
  currency_code: string;
  languages: string[];
  flag: string;
  phone_code: string;
}

const COUNTRIES = countriesData as Country[];

export async function GET(req: NextRequest) {
  // 1. Authenticate
  const ctx = authenticate(req);
  if (ctx instanceof NextResponse) return ctx;

  // 2. Parse query params
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10) || 10));
  const region = searchParams.get("region") ?? "";
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "name";
  const order = searchParams.get("order") ?? "asc";

  // 3. Build cache key from all filter params (NOT including api_key)
  const cacheKey = `countries:${page}:${limit}:${region}:${search}:${sort}:${order}`;
  const cached = cacheGet(cacheKey);
  if (cached) {
    logRequest(ctx, req, 200, true);
    return NextResponse.json(cached, {
      headers: { "X-Cache": "HIT", "X-Cache-TTL": "60s" },
    });
  }

  // 4. Filter
  let results = [...COUNTRIES];

  if (region) {
    const r = region.toLowerCase();
    results = results.filter((c) => c.region.toLowerCase() === r);
  }

  if (search) {
    const s = search.toLowerCase();
    results = results.filter(
      (c) =>
        c.name.toLowerCase().includes(s) ||
        c.capital.toLowerCase().includes(s)
    );
  }

  // 5. Sort
  const validSortFields = ["name", "population", "area"];
  const sortField = validSortFields.includes(sort) ? sort : "name";

  results.sort((a, b) => {
    const av = a[sortField as keyof Country];
    const bv = b[sortField as keyof Country];
    if (typeof av === "string" && typeof bv === "string") {
      return order === "desc" ? bv.localeCompare(av) : av.localeCompare(bv);
    }
    if (typeof av === "number" && typeof bv === "number") {
      return order === "desc" ? bv - av : av - bv;
    }
    return 0;
  });

  // 6. Paginate
  const total = results.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const pageData = results.slice(offset, offset + limit);

  const responseBody = {
    data: pageData,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
    },
    filters: {
      region: region || null,
      search: search || null,
      sort: sortField,
      order,
    },
    meta: {
      cached: false,
      cacheTTL: "60 seconds",
    },
  };

  // 7. Cache it
  cacheSet(cacheKey, { ...responseBody, meta: { cached: true, cacheTTL: "60 seconds" } });

  // 8. Log
  logRequest(ctx, req, 200, false);

  return NextResponse.json(responseBody, {
    headers: { "X-Cache": "MISS" },
  });
}
