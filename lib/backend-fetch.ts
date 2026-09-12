import "server-only";

export async function backendFetch(
  input: URL | RequestInfo,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    console.error(
      "Backend request failed:",
      error instanceof Error ? error.message : "Unknown network error"
    );
    return Response.json(
      { message: "The backend service is unavailable." },
      { status: 503 }
    );
  }
}
