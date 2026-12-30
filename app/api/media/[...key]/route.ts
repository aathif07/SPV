import { readObject } from "@/app/lib/storage";

export const dynamic = "force-dynamic";

type RouteProps = { params: Promise<{ key?: string[] }> };

export async function GET(_request: Request, { params }: RouteProps) {
  const { key: parts = [] } = await params;

  try {
    const key = parts.map((part) => decodeURIComponent(part)).join("/");
    const file = key ? await readObject(key) : null;
    if (!file) return new Response("Not found", { status: 404 });

    return new Response(file.body, {
      status: 200,
      headers: {
        "content-type": file.contentType,
        "content-length": String(file.body.byteLength),
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Media read failed", error);
    return new Response("Media unavailable", { status: 502 });
  }
}
