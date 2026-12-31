import { deleteMessage } from "@/app/lib/messages";
import { requireAdminApi } from "@/app/lib/post-payload";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { user, response } = await requireAdminApi();
  if (!user) return response;

  const { id } = await params;
  await deleteMessage(id);
  return Response.json({ ok: true });
}
