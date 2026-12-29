import { handleApi } from "../../../http-api.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  return handleApi(request);
}

export async function POST(request) {
  return handleApi(request);
}
