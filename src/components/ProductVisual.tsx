import React from 'react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  viewIndex?: number;
  size?: 'thumb' | 'card' | 'large';
}

export const RareCabinetCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <polygon points="50,6 70,26 50,46 30,26" fill="#6E0D25" />
    <polygon points="26,30 46,50 26,70 6,50" fill="#053d2c" />
    <polygon points="74,30 94,50 74,70 54,50" fill="#c59b27" />
    <polygon points="50,54 70,74 50,94 30,74" fill="#081f5c" />
  </svg>
);

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  viewIndex = 0,
  size = 'card',
}) => {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [product.imageData, product.id]);

  if (product.imageData && !imgError && viewIndex !== 2) {
    return (
      <img
        src={product.imageData}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-contain transition-transform duration-300 ${
          viewIndex === 1 ? 'scale-110 contrast-105' : ''
        }`}
      />
    );
  }

  if (viewIndex === 2) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-4 select-none">
        <RareCabinetCrest size={size === 'large' ? 92 : 52} />
        <p className="font-serif tracking-[0.22em] text-[#8B6208] text-xs mt-3 uppercase">
          Rare Cabinet Seal
        </p>
        {size === 'large' && (
          <p className="text-xs text-[#57534E] mt-1 max-w-[220px]">
            Serialized Certificate of Authenticity · {product.origin}
          </p>
        )}
      </div>
    );
  }

  const gradId = `rc-grad-${product.id}-${viewIndex}-${size}`;
  const lensId = `rc-lens-${product.id}-${viewIndex}-${size}`;
  const isAlt = viewIndex === 1;

  if (product.category === 'sunglasses') {
    const isCatEye = product.department === 'women';
    return (
      <svg
        viewBox="0 0 240 130"
        className="w-full h-full max-w-[210px] max-h-[140px] drop-shadow-sm"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id={lensId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isAlt ? product.accent : product.color} stopOpacity="0.95" />
            <stop offset="55%" stopColor={product.color} stopOpacity="0.88" />
            <stop offset="100%" stopColor="#090A0D" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={product.accent} />
            <stop offset="50%" stopColor="#F1DC97" />
            <stop offset="100%" stopColor="#8B6208" />
          </linearGradient>
        </defs>

        {/* Subtle contact shadow */}
        <ellipse cx="120" cy="112" rx="84" ry="6" fill="rgba(20,20,22,0.08)" />

        {/* Temples */}
        <path d="M24 50 L6 38" stroke={`url(#${gradId})`} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M216 50 L234 38" stroke={`url(#${gradId})`} strokeWidth="4.5" strokeLinecap="round" />

        {isCatEye ? (
          <>
            <path
              d="M22 44 Q58 34 106 50 L100 84 Q58 100 28 76 Z"
              fill={`url(#${lensId})`}
              stroke={`url(#${gradId})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path
              d="M218 44 Q182 34 134 50 L140 84 Q182 100 212 76 Z"
              fill={`url(#${lensId})`}
              stroke={`url(#${gradId})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <path
              d="M26 44 Q66 36 106 46 L101 84 Q66 96 32 78 Z"
              fill={`url(#${lensId})`}
              stroke={`url(#${gradId})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path
              d="M214 44 Q174 36 134 46 L139 84 Q174 96 208 78 Z"
              fill={`url(#${lensId})`}
              stroke={`url(#${gradId})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Double Bridge */}
        <path d="M105 46 Q120 39 135 46" fill="none" stroke={`url(#${gradId})`} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M108 55 Q120 50 132 55" fill="none" stroke={`url(#${gradId})`} strokeWidth="2.5" strokeLinecap="round" />

        {/* Specular Lens Reflections */}
        <path d="M40 50 L62 78" stroke="rgba(255,255,255,0.28)" strokeWidth="5" strokeLinecap="round" />
        <path d="M54 48 L70 69" stroke="rgba(255,255,255,0.16)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M148 50 L170 78" stroke="rgba(255,255,255,0.28)" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (product.category === 'watches') {
    const dialBg = isAlt ? '#F8F5EE' : product.color;
    const handColor = isAlt ? '#141519' : '#F4EFE4';
    const isWomen = product.department === 'women';
    const r = isWomen ? 36 : 42;
    return (
      <svg
        viewBox="0 0 160 180"
        className="w-full h-full max-w-[170px] max-h-[160px] drop-shadow-sm"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3DF9B" />
            <stop offset="45%" stopColor={product.accent} />
            <stop offset="100%" stopColor="#7C5706" />
          </linearGradient>
        </defs>

        <ellipse cx="80" cy="170" rx="34" ry="5" fill="rgba(20,20,22,0.08)" />

        {/* Strap / Mesh Bracelet */}
        <rect x="61" y="10" width="38" height="44" rx="4" fill={isWomen ? `url(#${gradId})` : product.color} />
        <rect x="61" y="126" width="38" height="44" rx="4" fill={isWomen ? `url(#${gradId})` : product.color} />
        <line x1="65" y1="16" x2="65" y2="50" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="95" y1="16" x2="95" y2="50" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="65" y1="130" x2="65" y2="164" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="95" y1="130" x2="95" y2="164" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" strokeWidth="1.2" />

        {/* Crown & Pushers */}
        <rect x={80 + r + 1} y="84" width="7" height="12" rx="2" fill={`url(#${gradId})`} />
        {!isWomen && (
          <>
            <rect x={80 + r - 2} y="68" width="6" height="7" rx="1.5" fill={`url(#${gradId})`} />
            <rect x={80 + r - 2} y="105" width="6" height="7" rx="1.5" fill={`url(#${gradId})`} />
          </>
        )}

        {/* Outer Bezel & Dial */}
        <circle cx="80" cy="90" r={r + 5} fill={`url(#${gradId})`} />
        <circle cx="80" cy="90" r={r} fill={dialBg} stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />

        {/* Hour Markers */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const inner = r - 7;
          const outer = r - 3;
          return (
            <line
              key={deg}
              x1={80 + Math.sin(rad) * inner}
              y1={90 - Math.cos(rad) * inner}
              x2={80 + Math.sin(rad) * outer}
              y2={90 - Math.cos(rad) * outer}
              stroke={product.accent}
              strokeWidth={deg % 90 === 0 ? '2.4' : '1.3'}
              strokeLinecap="round"
            />
          );
        })}

        {/* Chronograph Subdials for Men's Watches */}
        {!isWomen && (
          <>
            <circle cx="67" cy="90" r="9" fill="none" stroke="rgba(197,155,39,0.45)" strokeWidth="1" />
            <circle cx="93" cy="90" r="9" fill="none" stroke="rgba(197,155,39,0.45)" strokeWidth="1" />
            <circle cx="80" cy="105" r="8" fill="none" stroke="rgba(197,155,39,0.45)" strokeWidth="1" />
          </>
        )}

        {/* Hands */}
        <line x1="80" y1="90" x2="80" y2={90 - r * 0.56} stroke={handColor} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="80" y1="90" x2={80 + r * 0.68} y2="90" stroke={handColor} strokeWidth="2" strokeLinecap="round" />
        <line x1="80" y1="94" x2="66" y2="70" stroke={product.accent} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="80" cy="90" r="3.5" fill={product.accent} />
      </svg>
    );
  }

  // Purses & Leather Goods
  const leatherColor = isAlt ? '#1D1E22' : product.color;
  return (
    <svg
      viewBox="0 0 200 160"
      className="w-full h-full max-w-[185px] max-h-[150px] drop-shadow-sm"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={product.name}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3DF9B" />
          <stop offset="50%" stopColor={product.accent} />
          <stop offset="100%" stopColor="#8B6208" />
        </linearGradient>
      </defs>

      <ellipse cx="100" cy="146" rx="68" ry="6" fill="rgba(20,20,22,0.08)" />

      {/* Handle */}
      <path
        d="M68 56 C68 20, 132 20, 132 56"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="6.5"
        strokeLinecap="round"
      />

      {/* Bag Body */}
      <rect x="34" y="54" width="132" height="86" rx="12" fill={leatherColor} />
      {/* Flap */}
      <path
        d="M34 66 Q34 54 46 54 L154 54 Q166 54 166 66 L166 86 Q100 100 34 86 Z"
        fill={leatherColor}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />

      {/* Subtle Quilted Diamond Stitching */}
      <path
        d="M52 94 L72 114 L92 94 L112 114 L132 94 L152 114"
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />
      <path
        d="M52 114 L72 94 L92 114 L112 94 L132 114 L152 94"
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />

      {/* Signature 4-Diamond Gold Clasp */}
      <rect x="89" y="81" width="22" height="16" rx="3" fill={`url(#${gradId})`} />
      <polygon points="100,84 105,89 100,94 95,89" fill={leatherColor} />
    </svg>
  );
};
