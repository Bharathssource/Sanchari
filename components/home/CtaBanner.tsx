"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Headset } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/data/site-config";
import ScrollReveal from "@/components/reactbits/ScrollReveal";

export default function CtaBanner() {
  const [phone, setPhone] = useState({
    display: siteConfig.contact.phone.display,
    tel: siteConfig.contact.phone.tel,
  });

  useEffect(() => {
    fetch("/api/v1/site-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.contactPhone) {
          setPhone({
            display: data.contactPhone,
            tel: data.contactPhoneTel || siteConfig.contact.phone.tel,
          });
        }
      })
      .catch(() => {});
  }, []);
  return (
    <section className="relative py-20 md:py-28 bg-[#0F3D2E] text-white overflow-hidden border-t border-white/10">
      
      {/* Subtle Ambient Radial Gold Glow */}
      <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-sanchari-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-black/20 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal direction="up" distance={20} duration={0.65}>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            
            {/* Headline & Subtitle */}
            <div className="text-center lg:text-left">
              <span className="text-sanchari-gold font-bold text-xs uppercase tracking-[0.28em] block mb-2 font-serif">
                BEGIN YOUR JOURNEY
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight text-white mb-2">
                Ready to Explore?
              </h2>
              <p className="text-white/80 text-sm sm:text-base font-normal max-w-md">
                Let&apos;s create memories that stay with you forever.
              </p>
            </div>

            {/* Actions & Concierge */}
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Center Luxury CTA Button */}
              <Link 
                href="/upcoming" 
                className="inline-flex items-center gap-3 bg-sanchari-gold hover:bg-white text-[#0F3D2E] font-bold px-8 py-4 rounded-full text-sm sm:text-base transition-all duration-300 shadow-lg hover:shadow-[0_10px_30px_rgba(212,175,55,0.25)] hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Plan Your Trip Now</span>
                <ArrowRight size={18} strokeWidth={2.5} />
              </Link>

              {/* Right Phone Contact */}
              <div className="flex items-center gap-3.5 bg-white/5 border border-white/10 rounded-full px-5 py-3">
                <div className="w-9 h-9 rounded-full bg-sanchari-gold/20 text-sanchari-gold flex items-center justify-center shrink-0 border border-sanchari-gold/30">
                  <Headset size={18} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Concierge</span>
                  <a href={phone.tel} className="text-sm font-bold text-white hover:text-sanchari-gold transition-colors duration-200">
                    {phone.display}
                  </a>
                </div>
              </div>
            </div>

          </div>
        </ScrollReveal>
      </div>

    </section>
  );
}
