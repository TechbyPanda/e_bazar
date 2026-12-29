import { env } from "@/config/env";
import { getAccessToken } from "@/lib/session";

/** Asks the API for a file as the signed-in user. The caller looks at the status and passes the body on. */
export async function fetchApiFile(path: string, signal?: AbortSignal): Promise<Response> {
  const accessToken = await getAccessToken();
  return fetch(`${env.API_URL}/api/v1${path}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    cache: "no-store",
    signal: signal ?? null,
  });
}

/** The API's file as our own answer, without its other headers. */
export function passFileOn(file: Response): Response {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  for (const name of ["Content-Type", "Content-Disposition"]) {
    const value = file.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(file.body, { headers });
}
