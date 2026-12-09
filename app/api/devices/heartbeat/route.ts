import { cookies } from "next/headers";

import {
  APP_INSTANCE_COOKIE_NAME,
} from "@/lib/auth-cookies";
import { apiFetch, refreshTokensOnce } from "@/lib/api-fetch";

async function forwardHeartbeat(appInstanceId: string) {
  return apiFetch("/api/devices/heartbeat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appInstanceId }),
  });
}

export async function POST() {
  const appInstanceId = (await cookies()).get(
    APP_INSTANCE_COOKIE_NAME
  )?.value;

  // Old sessions may predate device registration. Login will create this cookie.
  if (!appInstanceId) return new Response(null, { status: 204 });

  let response = await forwardHeartbeat(appInstanceId);
  if (response.status === 401 && (await refreshTokensOnce())) {
    response = await forwardHeartbeat(appInstanceId);
  }

  if (response.ok) return new Response(null, { status: 204 });

  return Response.json(
    { error: "Unable to update device heartbeat." },
    { status: response.status }
  );
}
