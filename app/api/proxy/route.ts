import { NextRequest, NextResponse } from "next/server";

// Helper to wait
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("target");
  const delay = parseInt(searchParams.get("delay") || "0");
  const failRate = parseFloat(searchParams.get("fail_rate") || "0.0"); // 0.0 to 1.0

  // 1. Validation
  if (!target) {
    return NextResponse.json(
      { error: "Missing 'target' query parameter" },
      { status: 400 }
    );
  }
  if (delay > 0) {
    await sleep(Math.min(delay, 10000));
  }

  if (Math.random() < failRate) {
    return NextResponse.json(
      { error: "CHAOS_MODE: Artificial Server Failure" },
      { status: 500 }
    );
  }

  try {
    // 4. The Proxy Fetch
    const response = await fetch(target, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      },
    });

  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch target URL. Is it valid?" },
      { status: 502 }
    );
  }
}

// Handle OPTIONS for CORS pre-flight checks
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}