/**
 * Central Business & Contact Configuration for Sanchari
 * Single source of truth for business details, phone, WhatsApp, emails, address, and social links.
 */

export interface ContactPhone {
  display: string;
  tel: string;
  raw: string;
  hours: string;
}

export interface ContactWhatsApp {
  number: string;
  url: string;
  label: string;
}

export interface ContactEmail {
  general: string;
  privacy: string;
  from: string;
}

export interface SocialLink {
  name: string;
  code: string;
  url: string;
  ariaLabel: string;
}

export interface SiteBrand {
  name: string;
  tagline: string;
  subSlogan: string;
  description: string;
  footerDescription: string;
  groupSizeOffer: string;
}

export interface SiteConfig {
  brand: SiteBrand;
  contact: {
    phone: ContactPhone;
    whatsapp: ContactWhatsApp;
    email: ContactEmail;
    hours: string;
  };
  socialLinks: SocialLink[];
}

export const siteConfig: SiteConfig = {
  brand: {
    name: "Sanchari",
    tagline: "EXPLORE. CONNECT. DISCOVER.",
    subSlogan: "Customized Comfortable Trips for Couple, Friends & Family",
    description:
      "We have the perfect trip for everyone. Curated travel experiences across Karnataka, Kerala and beyond with comfortable travel for 2 to 10 members.",
    footerDescription:
      "Curated premium travel experiences designed for those who seek to explore scenic destinations, create unforgettable memories, and build stronger bonds.",
    groupSizeOffer: "A minimum of 2 to 10 members",
  },
  contact: {
    phone: {
      display: "+91 99864 25593",
      tel: "tel:+919986425593",
      raw: "+919986425593",
      hours: "Mon - Sun: 8:00 AM - 10:00 PM",
    },
    whatsapp: {
      number: "919986425593",
      url: "https://wa.me/919986425593",
      label: "Chat on WhatsApp",
    },
    email: {
      general: "sancharitrips2.0@gmail.com",
      privacy: "sancharitrips2.0@gmail.com",
      from: "SANCHARI <sancharitrips2.0@gmail.com>",
    },
    hours: "Mon - Sun: 8:00 AM - 10:00 PM",
  },
  socialLinks: [
    { name: "Instagram", code: "Instagram", url: "https://www.instagram.com/sancharix.in?stkn=dHJuZWlydHJnZDhm", ariaLabel: "Follow @sancharix.in on Instagram" },
    { name: "WhatsApp", code: "WhatsApp", url: "https://wa.me/919986425593", ariaLabel: "Connect with Sanchari on WhatsApp" },
  ],
};

/**
 * Centralized WhatsApp message & URL generator for package cards & detail pages.
 * Dynamically includes package name with proper URL encoding.
 */
export function getPackageWhatsAppUrl(
  packageName: string,
  action: "booking" | "enquiry" = "booking",
  additionalNotice?: string
): string {
  const actionText = action === "booking" ? "booking" : "enquiring about";
  let message = `Hello SANCHARI,\nI am interested in ${actionText}:\n${packageName}`;
  if (additionalNotice) {
    message += `\n(${additionalNotice})`;
  } else if (packageName.toLowerCase().includes("hogenakkal")) {
    message += `\n(Note: ₹500 additional charge applies for the coracle ride)`;
  }
  message += `\n\nPlease share the available details and next steps.`;
  return `https://wa.me/${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/**
 * Centralized WhatsApp message & URL generator for general website enquiries.
 */
export function getGeneralWhatsAppUrl(): string {
  const message = `Hello SANCHARI,\nI would like to know more about your curated travel experiences.\n\nPlease share details on upcoming trips and available slots.`;
  return `https://wa.me/${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
