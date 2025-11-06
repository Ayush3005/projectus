import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const { data, error } = await supabase
    .from("wishes")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ wishes: data });
}

export async function POST(request: Request) {
  const body = await request.formData();
  const sender_name = body.get("name") as string | null;
  const message = body.get("message") as string | null;
  const image = body.get("image") as File | null;

  if (!message) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  let image_url: string | null = null;

  if (image && image.size > 0) {
    const buf = Buffer.from(await image.arrayBuffer());
    const fileName = `${Date.now()}_${image.name.replace(/\s+/g, "_")}`;
    const { data, error: uploadErr } = await supabase.storage
      .from("wishes-uploads")
      .upload(fileName, buf, {
        contentType: image.type,
        upsert: false,
      });
    if (uploadErr) {
      console.error(uploadErr);
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("wishes-uploads")
      .getPublicUrl(data.path);
    image_url = publicUrlData.publicUrl;
  }

  const x = Math.random() * 200 - 100;
  const y = Math.random() * 200 - 100;
  const z = Math.random() * 200 - 100;

  const { error } = await supabase.from("wishes").insert({
    sender_name: sender_name || "Anonymous",
    message,
    image_url,
    x,
    y,
    z,
    approved: true,
  });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
