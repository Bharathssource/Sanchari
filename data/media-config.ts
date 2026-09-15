/**
 * Central Media Configuration for Sanchari
 * Single source of truth for logos, hero assets, videos, and shared media paths.
 */

export interface VideoAsset {
  type: "youtube" | "html5";
  youtubeId?: string;
  embedUrl?: string;
  src?: string;
  mobileSrc?: string;
  poster?: string;
  title: string;
  hasAudio?: boolean;
}

export interface BannerSlide {
  id: string;
  src: string;
  alt: string;
  href: string;
  width: number;
  height: number;
  isActive?: boolean;
  order?: number;
}

export interface MediaConfig {
  logos: {
    official: string;
    transparent: string;
    default: string;
  };
  hero: {
    primary: string;
    banner: string;
    bannerGroup: string;
    sunrise: string;
    bg: string;
  };
  banners: {
    banner1: string;
    banner2: string;
    banner3: string;
    slides: BannerSlide[];
  };
  promo: {
    flyer: string;
  };
  videos: {
    homepageVideo: VideoAsset;
    heroVideo: VideoAsset;
  };
  galleryShared: {
    campfire: string;
    jeep: string;
    trek: string;
    waterfall: string;
  };
}

export const mediaConfig: MediaConfig = {
  logos: {
    official: "/logo-preview/logo-option-3.png",
    transparent: "/logo/logo-transparent.png",
    default: "/logo.png",
  },
  hero: {
    primary: "/images/hero/hero-expedition-8k.jpg",
    banner: "/images/banners/banner1.jpeg",
    bannerGroup: "/images/banners/banner2.jpeg",
    sunrise: "/images/hero/hero-sunrise.jpg",
    bg: "/images/hero/hero-bg.jpg",
  },
  banners: {
    banner1: "/images/banners/banner1.jpeg",
    banner2: "/images/banners/banner2.jpeg",
    banner3: "/images/banners/banner3.png",
    slides: [
      {
        id: "banner-1",
        src: "/images/banners/banner1.jpeg",
        alt: "Journeys That Stay With You Forever - Sanchari Wander. Discover. Connect.",
        href: "/upcoming",
        width: 1365,
        height: 768,
        isActive: true,
        order: 1,
      },
      {
        id: "banner-3",
        src: "/images/banners/banner3.png",
        alt: "Sanchari Expeditions — Explore Unseen Trails & Scenic Escapes",
        href: "/upcoming",
        width: 1920,
        height: 819,
        isActive: true,
        order: 2,
      },
    ],
  },
  promo: {
    flyer: "/images/banners/banner2.jpeg",
  },
  videos: {
    homepageVideo: {
      type: "html5",
      src: "/videos/homepage-video.mp4",
      mobileSrc: "/videos/homepage-video-mobile.mp4",
      poster: "/images/video/homepage-video-poster.jpg",
      title: "Sanchari Expeditions & Adventures",
      hasAudio: false,
    },
    heroVideo: {
      type: "html5",
      src: "/videos/homepage-video.mp4",
      mobileSrc: "/videos/homepage-video-mobile.mp4",
      poster: "/images/video/homepage-video-poster.jpg",
      title: "Sanchari Adventure Experience",
      hasAudio: false,
    },
  },
  galleryShared: {
    campfire: "/images/gallery/gallery-campfire.jpg",
    jeep: "/images/gallery/gallery-jeep.jpg",
    trek: "/images/gallery/gallery-trek.jpg",
    waterfall: "/images/gallery/gallery-waterfall.jpg",
  },
};
