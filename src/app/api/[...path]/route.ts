import type { NextRequest } from "next/server";

/**
 * Same-origin proxy: the browser calls /api/* on the web app, and this forwards to the Spring Boot API.
 * No CORS setup is needed and the API address stays on the server (API_URL, read at runtime).
 */
export const dynamic = "force-dynamic";

const TARGET = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
const DROP_REQUEST = ["connection", "keep-alive", "transfer-encoding", "upgrade", "host", "content-length", "accept-encoding"];
const DROP_RESPONSE = ["connection", "keep-alive", "transfer-encoding", "content-encoding", "content-length"];

async function proxy(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const url = `${TARGET}/api/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;
  const headers = new Headers(req.headers);
  DROP_REQUEST.forEach((h) => headers.delete(h));
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) headers.set("x-forwarded-for", forwardedFor);

  const init: RequestInit & { duplex?: "half" } = { method: req.method, headers, redirect: "manual", cache: "no-store" };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
    init.duplex = "half";
  }

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    return Response.json(
      { status: 502, code: "api_unreachable", message: "We could not reach InternLink. Try again in a minute." },
      { status: 502 },
    );
  }
  const out = new Headers(res.headers);
  DROP_RESPONSE.forEach((h) => out.delete(h));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
