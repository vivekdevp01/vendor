import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { LRUCache } from "lru-cache";


const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 100;
const OTP_RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const OTP_RATE_LIMIT_MAX = 5;
const RESET_RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RESET_RATE_LIMIT_MAX = 5;


const cacheOptions = {
  max: 10000, // Max 10,000 IPs/endpoints
  ttl: Math.max(RATE_LIMIT_WINDOW_MS, OTP_RATE_LIMIT_WINDOW_MS, RESET_RATE_LIMIT_WINDOW_MS), // Longest window
  updateAgeOnGet: false,
  allowStale: false,
};
const rateLimitCache = new LRUCache(cacheOptions);


const keyGenerator = (req) => {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-client-ip") ||
    req.ip ||
    "127.0.0.1";
  console.log(`Rate Limit IP: ${ip}`);
  return ip;
};


const applyRateLimit = ({ max, windowMs, endpoint }) => async (req) => {
  const ip = keyGenerator(req);
  const cacheKey = `${ip}:${endpoint}`;
  const now = Date.now();

  try {
    let state = rateLimitCache.get(cacheKey) || { count: 0, resetTime: now + windowMs };
    if (now >= state.resetTime) {
      state = { count: 0, resetTime: now + windowMs };
    }
    state.count += 1;
    rateLimitCache.set(cacheKey, state, { ttl: state.resetTime - now });
    const headers = new Headers();
    headers.set("x-ratelimit-limit", max.toString());
    const remaining = Math.max(0, max - state.count);
    headers.set("x-ratelimit-remaining", remaining.toString());
    headers.set("x-ratelimit-reset", Math.ceil(state.resetTime / 1000).toString());

    console.log(
      `Rate Limit Check: IP=${ip}, Endpoint=${endpoint}, Consumed=${state.count}, ` +
      `Remaining=${remaining}, Limit=${max}, Reset=${Math.ceil(state.resetTime / 1000)}`
    );

    if (state.count > max) {
      const message = "Too many requests, please try again later.";
      console.log(
        `Rate Limit Triggered: IP=${ip}, Endpoint=${endpoint}, Message=${message}, ` +
        `Limit=${max}, Remaining=0, Reset=${Math.ceil(state.resetTime / 1000)}`
      );
      return NextResponse.json({ error: message }, { status: 429, headers });
    }

    req.rateLimitHeaders = headers;
    return null;
  } catch (error) {
    console.error(`Rate Limit Error: ${error.message}`);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
};

export const withRateLimit = (handler) => async (req, ...args) => {
  const result = await applyRateLimit({
    max: RATE_LIMIT_MAX,
    windowMs: RATE_LIMIT_WINDOW_MS,
    endpoint: req.nextUrl.pathname,
  })(req);

  if (result) return result;

  const response = await handler(req, ...args);
  if (req.rateLimitHeaders) {
    for (const [key, value] of req.rateLimitHeaders) {
      response.headers.set(key, value);
    }
  }
  return response;
};

export const withOtpRateLimit = (handler) => async (req, ...args) => {
  const result = await applyRateLimit({
    max: OTP_RATE_LIMIT_MAX,
    windowMs: OTP_RATE_LIMIT_WINDOW_MS,
    endpoint: req.nextUrl.pathname,
  })(req);

  if (result) return result;

  const response = await handler(req, ...args);
  if (req.rateLimitHeaders) {
    for (const [key, value] of req.rateLimitHeaders) {
      response.headers.set(key, value);
    }
  }
  return response;
};

export const withResetRateLimit = (handler) => async (req, ...args) => {
  const result = await applyRateLimit({
    max: RESET_RATE_LIMIT_MAX,
    windowMs: RESET_RATE_LIMIT_WINDOW_MS,
    endpoint: req.nextUrl.pathname,
  })(req);

  if (result) return result;

  const response = await handler(req, ...args);
  if (req.rateLimitHeaders) {
    for (const [key, value] of req.rateLimitHeaders) {
      response.headers.set(key, value);
    }
  }
  return response;
};

export const withAuth = (handler, requireAdmin = false) => async (req, ...args) => {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (requireAdmin && !session.user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return withRateLimit(handler)(req, session, ...args);
};

export const withApiKey = (handler) => async (req, ...args) => {
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return withRateLimit(handler)(req, ...args);
};