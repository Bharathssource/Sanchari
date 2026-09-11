"use client";

import Image from "next/image";
import { Users, Phone, ArrowRight, Sparkles, MessageSquare } from "lucide-react";
import { mediaConfig } from "@/data/media-config";
import { siteConfig } from "@/data/site-config";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import GlareHover from "@/components/reactbits/GlareHover";

export default function CustomizedTripsSection() {
  const whatsappCustomUrl = `https://wa.me/${siteConfig.contact.whatsapp.number}?text=Hi%20Sanchari%2C%20I%20am%20interested%20in%20booking%20a%20customized%20trip%20for%20our%20group!`;

  return (
    <section className="py-24 md:py-32 bg-gradient-to-b from-[#0B2E22] to-[#0F3D2E] text-white relative overflow-hidden">
      {/* Background Subtle Accent */}
      <div className="absolute -right-40 -top-40 w-96 h-96 rounded-full bg-sanchari-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-40 -bottom-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Official Client Flyer with React Bits Glare Hover */}
          <div className="lg:col-span-6">
            <ScrollReveal direction="up" distance={20} duration={0.65}>
              <a
                href={whatsappCustomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden rounded-3xl border border-sanchari-gold/40 shadow-2xl transition-all duration-500 hover:border-sanchari-gold hover:shadow-[0_20px_50px_rgba(212,175,55,0.2)] cursor-pointer"
              >
                <GlareHover glareColor="rgba(212, 175, 55, 0.15)" maxOpacity={0.16}>
                  <div className="relative aspect-[1600/677] w-full overflow-hidden bg-black/40">
                    <Image
                      src={mediaConfig.banners.banner2}
                      alt="Sanchari - Solo, Couple or Friends - Every Journey, Perfectly Yours - Count Memories Not Years"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                      <span className="inline-flex items-center gap-2 bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                        <span>Click to Inquire on WhatsApp</span>
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </GlareHover>
              </a>
            </ScrollReveal>
          </div>

          {/* Right Column: Information and CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <ScrollReveal direction="up" distance={20} duration={0.65} delay={0.15}>
              <span className="text-sanchari-gold font-bold text-xs uppercase tracking-[0.25em] font-serif block mb-2">
                PRIVATE &amp; CUSTOMIZED DEPARTURES
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight text-white mb-4 leading-tight">
                Customized Trips for Couples, Friends &amp; Families
              </h2>

              <p className="text-white/85 text-base sm:text-lg leading-relaxed mb-6 font-normal">
                Travel comfortably on your own dates with your own private vehicle, tailored itineraries, and verified trip leads. Designed specifically for intimate groups of <strong className="text-sanchari-gold font-semibold">2 to 10 members</strong>.
              </p>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-sanchari-gold font-bold text-sm mb-1">
                    <Users size={16} />
                    <span>2 to 10 Members</span>
                  </div>
                  <p className="text-xs text-white/70">Customized private vehicle & dedicated stays</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-sanchari-gold font-bold text-sm mb-1">
                    <Sparkles size={16} />
                    <span>Flexible Dates</span>
                  </div>
                  <p className="text-xs text-white/70">Weekday or weekend slots of your choice</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={whatsappCustomUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-sanchari-gold text-[#0F3D2E] hover:bg-white font-bold text-sm px-6 py-3.5 rounded-full transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <MessageSquare size={16} />
                  <span>Chat on WhatsApp</span>
                  <ArrowRight size={16} />
                </a>

                <a
                  href={siteConfig.contact.phone.tel}
                  className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm px-6 py-3.5 rounded-full transition-all duration-300"
                >
                  <Phone size={16} className="text-sanchari-gold" />
                  <span>Call {siteConfig.contact.phone.display}</span>
                </a>
              </div>
            </ScrollReveal>
          </div>

        </div>
      </div>
    </section>
  );
}
