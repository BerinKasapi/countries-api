// POST /api/register
// Body: { name: string, email: string }
// Returns: { apiKey, name, email, quota }

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { saveKey, getAllKeys } from "@/lib/db";

export async function POST(req: NextRequest) {
  let body: { name?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { name, email } = body;

  if (!name || !email) {
    return NextResponse.json(
      { error: "Both 'name' and 'email' fields are required." },
      { status: 400 }
    );
  }

  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  // Check if email already registered
  const existing = Object.values(getAllKeys()).find((k) => k.email === email);
  if (existing) {
    return NextResponse.json(
      { error: "This email is already registered.", apiKey: existing.key },
      { status: 409 }
    );
  }

  const apiKey = uuidv4();
  const today = new Date().toISOString().split("T")[0];

  saveKey({
    key: apiKey,
    name,
    email,
    createdAt: new Date().toISOString(),
    requestCount: 0,
    dailyCount: 0,
    dailyReset: today,
  });

  return NextResponse.json(
    {
      message: "API key created successfully! Save this key – it won't be shown again.",
      apiKey,
      name,
      email,
      dailyQuota: 100,
      usage: "Include your key as: x-api-key: <your_key>  OR  ?api_key=<your_key>",
    },
    { status: 201 }
  );
}
