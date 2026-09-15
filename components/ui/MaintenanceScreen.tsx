import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Phone, ShieldCheck, Clock } from "lucide-react";
import { MaintenanceSettings } from "@/lib/admin-cms";
import { siteConfig } from "@/data/site-config";

interface MaintenanceScreenProps {
  settings: MaintenanceSettings;
  contactPhone?: string;
  contactWhatsapp?: string;
  siteLogo?: string;
}

export default function MaintenanceScreen({
  settings,
  contactPhone = siteConfig.contact.phone.display,
  contactWhatsapp = siteConfig.contact.phone.display,
  siteLogo,
}: MaintenanceScreenProps) {
  const whatsappClean = (contactWhatsapp || siteConfig.contact.phone.display).replace(/[^0-9]/g, "");
  const phoneClean = (contactPhone || siteConfig.contact.phone.display).replace(/[^0-9+]/g, "");
  const effectiveLogo = siteLogo || "/logo/official-logo.png";
  const isLogo3 = Boolean(
    effectiveLogo && (
      effectiveLogo.includes("logo-option-3") ||
      effectiveLogo.includes("logo-3") ||
      effectiveLogo.includes("option-3")
    )
  );

  return (
    <div className="min-h-screen bg-[#0F3D2E] text-[#F6F5F0] flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden selection:bg-[#D4AF37] selection:text-[#0F3D2E]">
      {/* Background Ambience / Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Header / Brand */}
      <header className="relative z-10 max-w-5xl mx-auto w-full flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-white/10 p-1 flex items-center justify-center border border-white/20">
            <Image
              src={effectiveLogo}
              alt="SANCHARI"
              width={32}
              height={32}
              className={`object-contain ${isLogo3 ? "scale-[1.18]" : ""}`}
              style={isLogo3 ? { transform: "scale(1.18)" } : undefined}
            />
          </div>
          <div>
            <span className="font-serif font-black text-xl tracking-tight text-[#F6F5F0]">
              SANCHARI
            </span>
            <p className="text-[10px] tracking-widest uppercase text-[#D4AF37] font-semibold">
              Count Memories, Not Years
            </p>
          </div>
        </div>

        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-semibold transition-colors border border-white/15"
        >
          <ShieldCheck size={13} className="text-[#D4AF37]" />
          <span>Staff Login</span>
        </Link>
      </header>

      {/* Central Hero Notice */}
      <main className="relative z-10 max-w-2xl mx-auto w-full py-12 sm:py-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
          <span>Scheduled Platform Maintenance</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#F6F5F0] leading-tight">
          {settings.heading || "Scheduled Experience Upgrades in Progress"}
        </h1>

        <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl mx-auto">
          {settings.message ||
            "Sanchari is undergoing routine platform enhancement to bring you an even better travel booking experience. We will be back online shortly."}
        </p>

        {settings.expectedReturn && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-xs sm:text-sm text-[#D4AF37]">
            <Clock size={16} />
            <span>Expected Return: <strong className="text-white">{settings.expectedReturn}</strong></span>
          </div>
        )}

        {/* Customer Concierge Links */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent("Hi Sanchari team, I was visiting your website and would like to inquire about upcoming trips.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-950/40 transition-all hover:scale-102 active:scale-98"
          >
            <MessageSquare size={16} />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href={`tel:${phoneClean}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-[#F6F5F0] border border-white/20 text-xs sm:text-sm font-semibold transition-all hover:scale-102 active:scale-98"
          >
            <Phone size={16} />
            <span>Call {contactPhone}</span>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full text-center text-xs text-white/50 pb-2">
        <p>© {new Date().getFullYear()} Sanchari Experiences. All rights reserved.</p>
      </footer>
    </div>
  );
}
