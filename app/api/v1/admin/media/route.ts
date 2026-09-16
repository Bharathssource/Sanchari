import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { isSupabaseServerConfigured, getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    // Query database to find which trips/destinations use which images
    let trips: { title: string; images: { imageUrl: string }[] }[] = [];
    let destinations: { title: string; heroImage: string | null }[] = [];
    try {
      trips = await prisma.trip.findMany({
        select: { title: true, images: { select: { imageUrl: true } } },
      });
      destinations = await prisma.destination.findMany({
        select: { title: true, heroImage: true },
      });
    } catch {
      const { allTrips } = await import("@/data/trips");
      trips = allTrips.map((t) => ({
        title: t.title,
        images: [{ imageUrl: t.image }, ...(t.gallery || []).map((g) => ({ imageUrl: g }))],
      }));
    }

    // Build usage map
    const usageMap: Record<string, string[]> = {};
    for (const trip of trips) {
      for (const img of trip.images) {
        if (!usageMap[img.imageUrl]) usageMap[img.imageUrl] = [];
        usageMap[img.imageUrl].push(trip.title);
      }
    }
    for (const dest of destinations) {
      if (dest.heroImage) {
        if (!usageMap[dest.heroImage]) usageMap[dest.heroImage] = [];
        usageMap[dest.heroImage].push(`Destination: ${dest.title}`);
      }
    }

    const assets: Array<{
      id: string;
      url: string;
      name: string;
      type: "video" | "image";
      usedIn: string[];
      uploadedAt: string;
    }> = [];

    // 1. Uploaded user files (Supabase Storage in production, local filesystem fallback in dev/tests)
    if (isSupabaseServerConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        const { data: storageFiles, error: storageError } = await supabase.storage
          .from("media")
          .list("", {
            limit: 200,
            sortBy: { column: "created_at", order: "desc" },
          });

        if (storageError) {
          console.warn("[ADMIN MEDIA LIST] Supabase storage list warning:", storageError.message);
        } else if (storageFiles && Array.isArray(storageFiles)) {
          for (const file of storageFiles) {
            if (!file.name || file.name.startsWith(".") || file.name === ".emptyFolderPlaceholder") continue;
            const { data: urlData } = supabase.storage.from("media").getPublicUrl(file.name);
            const url = urlData.publicUrl;
            const isVideo = file.name.endsWith(".mp4") || file.name.endsWith(".webm") || file.name.endsWith(".mov");
            assets.push({
              id: `sb_${file.id || file.name}`,
              url,
              name: file.name,
              type: isVideo ? "video" : "image",
              usedIn: usageMap[url] || [],
              uploadedAt: file.created_at || new Date().toISOString(),
            });
          }
        }
      } catch (sbErr) {
        console.warn("[ADMIN MEDIA LIST] Could not read from Supabase storage:", sbErr);
      }
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      let uploadFiles: string[] = [];
      try {
        uploadFiles = await fs.readdir(uploadDir);
      } catch {
        uploadFiles = [];
      }

      for (const file of uploadFiles) {
        if (file.startsWith(".")) continue;
        const url = `/uploads/${file}`;
        const isVideo = file.endsWith(".mp4") || file.endsWith(".webm") || file.endsWith(".mov");
        assets.push({
          id: `upl_${file}`,
          url,
          name: file,
          type: isVideo ? "video" : "image",
          usedIn: usageMap[url] || [],
          uploadedAt: new Date().toISOString(),
        });
      }
    }

    // 2. Initial curated images from catalog (so media library is rich immediately)
    const existingUrls = new Set(assets.map((a) => a.url));
    for (const [url, usedIn] of Object.entries(usageMap)) {
      if (!url.startsWith("/uploads/") && !existingUrls.has(url)) {
        const filename = url.split("/").pop() || url;
        assets.push({
          id: `cat_${filename}`,
          url,
          name: filename,
          type: url.endsWith(".mp4") ? "video" : "image",
          usedIn,
          uploadedAt: "Catalog Initial",
        });
      }
    }

    return NextResponse.json({ assets, media: assets }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN MEDIA LIST ERROR]:", err);
    return NextResponse.json({ error: "Failed to load media assets." }, { status: 500 });
  }
}
