import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  readApiResponse,
  readRequestJson,
  requestBackend,
  sameOriginRequest,
  sessionFromRequest,
} from "@/lib/api/auth-server";

export async function POST(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  if (!sameOriginRequest(request))
    return NextResponse.json(
      { error: { message: "Cross-origin request denied." } },
      { status: 403 },
    );
  const { action } = await context.params;
  const needsSession =
    action === "send-verification" || action === "verify-email";
  if (
    !needsSession &&
    action !== "forgot-password" &&
    action !== "reset-password"
  ) {
    return NextResponse.json(
      { error: { message: "Unknown recovery action." } },
      { status: 404 },
    );
  }
  const input = await readRequestJson(request);
  if ("error" in input) return input.error;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (needsSession) {
    const session = await sessionFromRequest(request);
    if (!session)
      return NextResponse.json(
        { error: { message: "Sign in to verify your email." } },
        { status: 401 },
      );
    headers.Authorization = `Bearer ${session.accessToken}`;
  }
  const backend = await requestBackend(`/auth/recovery/${action}`, {
    method: "POST",
    headers,
    body: JSON.stringify(input.data),
  });
  const result = await readApiResponse(backend);
  if ("error" in result) return result.error;
  const response = NextResponse.json(result.data, { status: backend.status });
  if (action === "reset-password") clearAuthCookies(response);
  return response;
}
