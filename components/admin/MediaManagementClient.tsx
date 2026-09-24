"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Upload,
  Image as ImageIcon,
  Copy,
  Trash2,
  Check,
  Loader2,
  Search,
  ExternalLink,
  Plus,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface MediaItem {
  id: string;
  url: string;
  name: string;
  size?: number;
  type: "image" | "video";
  usedIn: string[];
  uploadedAt: string;
}

export default function MediaManagementClient() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  const fetchMedia = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/media");
      const data = await res.json();
      if (data.media || data.assets) {
        setMedia(data.media || data.assets);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load media files.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const res = await csrfFetch("/api/v1/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        showToast("Photo uploaded successfully! 📸", "success");
        fetchMedia();
      } else {
        showToast(data.error || "Failed to upload photo.", "error");
      }
    } catch (err) {
      showToast("Network error uploading photo.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast("Photo link copied to clipboard! 📋", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = media.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.usedIn.some((u) => u.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Photo & Video Assets
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {media.length} Photos
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Media Library
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Upload pictures from your smartphone or camera to use across trips and banners.
          </p>
        </div>

        <div>
          <label
            htmlFor="media-file-input"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 cursor-pointer shrink-0"
          >
            {isUploading ? (
              <>
                <Loader2 size={18} className="animate-spin text-[#D4AF37]" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload size={18} className="text-[#D4AF37]" strokeWidth={2.5} />
                <span>Upload New Photo</span>
              </>
            )}
          </label>
          <input
            id="media-file-input"
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="hidden"
          />
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search photos by trip name or file name..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
          />
        </div>
      </div>

      {/* Photos Grid */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading photos...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ImageIcon size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No photos found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Tap &ldquo;Upload New Photo&rdquo; to add photos from your phone gallery or computer.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((item) => {
            const isCopied = copiedId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:border-[#0F3D2E]/40 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="relative aspect-4/3 w-full bg-gray-100 overflow-hidden">
                  <Image unoptimized
                    src={item.url}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                  {item.usedIn.length > 0 && (
                    <span className="absolute top-2 left-2 text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#0F3D2E]/90 text-white backdrop-blur-xs shadow-xs">
                      Used
                    </span>
                  )}
                </div>

                <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-[#0F3D2E] truncate">
                      {item.name}
                    </h4>
                    {item.usedIn.length > 0 ? (
                      <p className="text-[10px] text-emerald-700 font-medium truncate mt-0.5">
                        In: {item.usedIn.join(", ")}
                      </p>
                    ) : (
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Not used in any trip yet
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(item.url, item.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-[#0F3D2E] transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check size={12} className="text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded text-gray-400 hover:text-gray-700"
                      title="View Full Size"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
