import type { NextRequest } from "next/server";
import { parseSourceParam, toOrderSource } from "@/features/admin/utils/parseSourceParam";
import { parseStatusParam } from "@/features/admin/utils/parseStatusParam";
import { fetchApiFile, passFileOn } from "@/lib/apiFile";

// Called by ExportOrders, which shows what went wrong. The API checks that it is the admin.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const status = parseStatusParam(params.get("status") ?? undefined);
  const source = parseSourceParam(params.get("source") ?? undefined);
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries({ status, ...toOrderSource(source) })) {
    if (value) query.set(name, value);
  }

  try {
    // The signal: when the admin cancels, the API stops reading orders too.
    const file = await fetchApiFile(`/admin/orders/export?${query}`, request.signal);
    return file.ok ? passFileOn(file) : new Response(null, { status: file.status });
  } catch (error) {
    if (!request.signal.aborted) console.error(error);
    return new Response(null, { status: 502 });
  }
}
