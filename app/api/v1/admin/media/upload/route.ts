import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import { isSupabaseServerConfigured, getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No photo or video file was provided." },
        { status: 400 }
      );
    }

    // Validate size (max 50MB for video, 15MB for photos)
    const isVideo = file.type.startsWith("video/");
    const maxBytes = isVideo ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `File is too large. Maximum size is ${isVideo ? "50MB for video" : "15MB for photo"}.`,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const originalExt = path.extname(file.name) || (isVideo ? ".mp4" : ".jpg");
    const sanitizedBase = file.name
      .replace(originalExt, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .substring(0, 30);

    const safeFilename = `${sanitizedBase}-${Date.now()}${originalExt}`;
    const contentType = file.type || (isVideo ? "video/mp4" : "image/jpeg");

    let publicUrl = "";

    if (isSupabaseServerConfigured()) {
      const supabase = getSupabaseAdmin();

      // Upload image/video buffer to Supabase Storage bucket "media"
      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(safeFilename, buffer, {
          contentType,
          upsert: true,
        });

      if (uploadError) {
        // If bucket doesn't exist yet, attempt to create public bucket "media" and retry once
        if (uploadError.message?.toLowerCase().includes("bucket not found")) {
          await supabase.storage.createBucket("media", { public: true });
          const { error: retryError } = await supabase.storage
            .from("media")
            .upload(safeFilename, buffer, {
              contentType,
              upsert: true,
            });
          if (retryError) {
            console.error("[SUPABASE STORAGE UPLOAD RETRY ERROR]:", retryError);
            throw retryError;
          }
        } else {
          console.error("[SUPABASE STORAGE UPLOAD ERROR]:", uploadError);
          throw uploadError;
        }
      }

      const { data: urlData } = supabase.storage
        .from("media")
        .getPublicUrl(safeFilename);

      publicUrl = urlData.publicUrl;
    } else {
      // Local filesystem upload fallback for development/tests
      const uploadDir = path.join(process.cwd(), "public", "uploads");

      await fs.mkdir(uploadDir, { recursive: true });
      const targetPath = path.join(uploadDir, safeFilename);
      await fs.writeFile(targetPath, buffer);

      publicUrl = `/uploads/${safeFilename}`;
    }

    await logAdminActivity(
      `Uploaded media: ${file.name}`,
      auth.user.name,
      `Saved as ${publicUrl}`
    );

    return NextResponse.json(
      {
        success: true,
        message: "Photo uploaded successfully.",
        url: publicUrl,
        name: file.name,
        size: file.size,
        type: isVideo ? "video" : "image",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    console.error("[ADMIN UPLOAD ERROR]:", err);
    return NextResponse.json(
      { error: "Could not save uploaded media. Please try again." },
      { status: 500 }
    );
  }
}
