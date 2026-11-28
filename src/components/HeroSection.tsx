import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Department, HeroSettings } from '../types';

interface HeroSectionProps {
  heroSettings: HeroSettings;
  activeCoupon: string;
  onClaimOffer: () => void;
  onSelectVault: (dept: Department) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroSettings,
  activeCoupon,
  onClaimOffer,
  onSelectVault,
}) => {
  const isClaimed = activeCoupon.toUpperCase() === heroSettings.couponCode.toUpperCase();

  return (
    <section className="relative bg-[#111214] text-[#FAF9F6] border-b border-[#C59B27]/30 overflow-hidden">
      {/* Optional Admin-uploaded Hero Background Media with Measured Scrim */}
      {heroSettings.mediaData && (
        <>
          {heroSettings.mediaType === 'video' ? (
            <video
              src={heroSettings.mediaData}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
            />
          ) : (
            <img
              src={heroSettings.mediaData}
              alt={heroSettings.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#111214]/90 via-[#111214]/75 to-[#111214]/65 pointer-events-none" />
        </>
      )}

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="flex flex-col justify-between gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#C59B27] font-medium mb-3">
                Rare Cabinet · Own the Uncommon
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.08] tracking-tight text-[#FAF9F6] max-w-2xl">
                {heroSettings.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#D6D2C9] max-w-xl leading-relaxed">
                {heroSettings.subtitle}. Apply privilege code{' '}
                <span className="font-mono text-[#E4C773] font-medium">{heroSettings.couponCode}</span>{' '}
                at checkout.
              </p>
              {heroSettings.validity && (
                <p className="mt-2 text-xs text-[#A8A29E] tracking-wide">
                  {heroSettings.validity} · Complimentary insured courier included
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {heroSettings.showButton === 'yes' && (
                <button
                  type="button"
                  onClick={onClaimOffer}
                  style={{ backgroundColor: heroSettings.buttonColor || '#6E0D25' }}
                  className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#C59B27] text-white text-sm font-semibold tracking-wider uppercase rounded hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                >
                  {isClaimed ? <Check className="w-4 h-4 text-[#E4C773]" /> : null}
                  <span>{isClaimed ? `Privilege ${heroSettings.couponCode} Active` : heroSettings.buttonText}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectVault('men')}
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/20 hover:border-[#C59B27] text-sm font-medium text-[#FAF9F6] rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Vaults</span>
                <ArrowRight className="w-4 h-4 text-[#C59B27]" />
              </button>
            </div>
          </div>

          {/* Direct Vault Entry Cards (Clean Hairline Borders, No Thick Left Stripes) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectVault('men')}
              className="group text-left p-4 rounded border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] hover:border-[#C59B27]/70 transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="font-serif text-lg font-medium text-[#E4C773] group-hover:text-white transition-colors">
                  Gentlemen&apos;s Vault
                </div>
                <div className="text-xs text-[#A8A29E] mt-0.5">
                  Titanium aviators, chronographs &amp; calfskin wallets
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#C59B27] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => onSelectVault('women')}
              className="group text-left p-4 rounded border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] hover:border-[#C59B27]/70 transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="font-serif text-lg font-medium text-[#E4C773] group-hover:text-white transition-colors">
                  Ladies Vault
                </div>
                <div className="text-xs text-[#A8A29E] mt-0.5">
                  Cat-eye frames, pearl watches &amp; quilted lambskin
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#C59B27] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
