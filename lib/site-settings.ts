import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/data/site-config";
import { getSiteLogo } from "@/lib/admin-cms";
import { mediaConfig } from "@/data/media-config";

export interface PublicSiteSettings {
  siteName: string;
  siteTagline: string;
  siteLogo: string;
  contactPhone: string;
  contactPhoneTel: string;
  contactWhatsappNumber: string;
  contactWhatsappUrl: string;
  contactEmail: string;
  instagramUrl: string;
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const currentLogo = await getSiteLogo();
  const fallback: PublicSiteSettings = {
    siteName: siteConfig.brand.name,
    siteTagline: siteConfig.brand.tagline,
    siteLogo: currentLogo || mediaConfig.logos.official || "/logo-preview/logo-option-3.png",
    contactPhone: siteConfig.contact.phone.display,
    contactPhoneTel: siteConfig.contact.phone.tel,
    contactWhatsappNumber: siteConfig.contact.whatsapp.number,
    contactWhatsappUrl: siteConfig.contact.whatsapp.url,
    contactEmail: siteConfig.contact.email.general,
    instagramUrl:
      siteConfig.socialLinks.find((s) => s.name === "Instagram")?.url ||
      "https://www.instagram.com/sancharix.in/",
  };

  try {
    const settings = await prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            "siteName",
            "siteTagline",
            "siteLogo",
            "contactPhone",
            "contactWhatsapp",
            "contactEmail",
            "instagramUrl",
          ],
        },
      },
    });

    const map = new Map<string, string>();
    for (const s of settings) {
      map.set(s.key, s.value);
    }

    const phoneDisplay = map.get("contactPhone") || fallback.contactPhone;
    const phoneClean = phoneDisplay.replace(/[^0-9+]/g, "");
    const phoneTel = phoneClean.startsWith("+") ? `tel:${phoneClean}` : `tel:+${phoneClean}`;

    const whatsappDisplay = map.get("contactWhatsapp") || fallback.contactWhatsappNumber;
    const whatsappClean = whatsappDisplay.replace(/[^0-9]/g, "");
    const whatsappUrl = `https://wa.me/${whatsappClean || "919986425593"}`;

    return {
      siteName: map.get("siteName") || fallback.siteName,
      siteTagline: map.get("siteTagline") || fallback.siteTagline,
      siteLogo: map.get("siteLogo") || currentLogo || fallback.siteLogo,
      contactPhone: phoneDisplay,
      contactPhoneTel: phoneTel,
      contactWhatsappNumber: whatsappClean || fallback.contactWhatsappNumber,
      contactWhatsappUrl: whatsappUrl,
      contactEmail: map.get("contactEmail") || fallback.contactEmail,
      instagramUrl: map.get("instagramUrl") || fallback.instagramUrl,
    };
  } catch (error) {
    console.warn("Failed to query public site settings from DB, using fallback:", error);
    return fallback;
  }
}
