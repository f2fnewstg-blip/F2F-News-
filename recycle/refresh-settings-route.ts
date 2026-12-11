import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/** One-shot cache refresh for local content updates. */
export async function GET() {
  revalidateTag("settings", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/about-us");
  return NextResponse.json({ ok: true });
}
