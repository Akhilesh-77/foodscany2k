import React, { useState } from 'react';
import type { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
  aspectClass?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800/80 ${aspectClass} ${className}`}
      >
        <img
          src={product.image}
          alt={`${product.name} by ${product.brand}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const theme = product.svgTheme ?? {
    primary: '#DDD6FE',
    secondary: '#7C3AED',
    accent: '#38BDF8',
    shape: 'box' as const,
    labelShort: product.brand.toUpperCase().slice(0, 10),
    subLabel: product.category.toUpperCase(),
  };

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${aspectClass} ${className}`}
      style={{
        background: `radial-gradient(circle at 22% 18%, ${theme.primary}, #F8FAFC 72%)`,
      }}
      role="img"
      aria-label={`${product.name} packaged illustration`}
    >
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`foil-${product.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="48%" stopColor={theme.primary} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`band-${product.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={theme.secondary} />
            <stop offset="100%" stopColor={theme.accent} />
          </linearGradient>
          <filter id={`shadow-${product.id}`} x="-20%" y="-10%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1E1B4B" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Subtle studio plinth line */}
        <ellipse cx="160" cy="206" rx="92" ry="14" fill="#94A3B8" fillOpacity="0.22" />

        {theme.shape === 'can' && (
          <g filter={`url(#shadow-${product.id})`}>
            <rect x="116" y="34" width="88" height="166" rx="18" fill={`url(#foil-${product.id})`} stroke="#94A3B8" strokeWidth="1.5" />
            <ellipse cx="160" cy="40" rx="40" ry="7" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
            <ellipse cx="160" cy="40" rx="22" ry="3.5" fill="#CBD5E1" />
            <rect x="116" y="72" width="88" height="72" fill={`url(#band-${product.id})`} />
            <rect x="124" y="38" width="12" height="158" rx="6" fill="#FFFFFF" fillOpacity="0.32" />
            <text x="160" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
              {theme.labelShort}
            </text>
            <text x="160" y="124" textAnchor="middle" fill="#F8FAFC" fontSize="7.5" fontWeight="600" letterSpacing="1">
              {theme.subLabel}
            </text>
            <text x="160" y="178" textAnchor="middle" fill="#334155" fontSize="9" fontFamily="JetBrains Mono, monospace">
              {product.servingSize}{product.servingUnit}
            </text>
          </g>
        )}

        {theme.shape === 'pouch' && (
          <g filter={`url(#shadow-${product.id})`}>
            <path
              d="M96 34 H224 L232 52 L226 190 L220 202 H100 L94 190 L88 52 Z"
              fill={`url(#foil-${product.id})`}
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <rect x="96" y="34" width="128" height="12" fill="#E2E8F0" />
            <rect x="95" y="78" width="130" height="76" fill={`url(#band-${product.id})`} />
            <path d="M108 46 L124 46 L118 196 L104 196 Z" fill="#FFFFFF" fillOpacity="0.28" />
            <text x="160" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
              {theme.labelShort}
            </text>
            <text x="160" y="131" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontWeight="600" letterSpacing="1">
              {theme.subLabel}
            </text>
            {/* Mini barcode */}
            <g transform="translate(132, 166)" fill="#334155">
              <rect x="0" y="0" width="2" height="16" />
              <rect x="4" y="0" width="4" height="16" />
              <rect x="10" y="0" width="2" height="16" />
              <rect x="14" y="0" width="3" height="16" />
              <rect x="20" y="0" width="2" height="16" />
              <rect x="25" y="0" width="5" height="16" />
              <rect x="33" y="0" width="2" height="16" />
              <rect x="38" y="0" width="4" height="16" />
              <rect x="45" y="0" width="2" height="16" />
              <rect x="50" y="0" width="3" height="16" />
            </g>
          </g>
        )}

        {theme.shape === 'bar' && (
          <g filter={`url(#shadow-${product.id})`}>
            <path
              d="M54 96 L70 86 H250 L266 96 L256 120 L266 144 L250 154 H70 L54 144 L64 120 Z"
              fill={`url(#foil-${product.id})`}
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <rect x="86" y="86" width="148" height="68" fill={`url(#band-${product.id})`} />
            <rect x="86" y="92" width="148" height="10" fill="#FFFFFF" fillOpacity="0.24" />
            <text x="160" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
              {theme.labelShort}
            </text>
            <text x="160" y="139" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontWeight="600" letterSpacing="1">
              {theme.subLabel}
            </text>
          </g>
        )}

        {theme.shape === 'box' && (
          <g filter={`url(#shadow-${product.id})`}>
            <rect x="92" y="40" width="124" height="158" rx="8" fill={`url(#foil-${product.id})`} stroke="#94A3B8" strokeWidth="1.5" />
            <path d="M216 40 L232 48 V192 L216 198 Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.2" />
            <rect x="92" y="76" width="124" height="72" fill={`url(#band-${product.id})`} />
            <rect x="102" y="44" width="14" height="150" fill="#FFFFFF" fillOpacity="0.25" />
            <text x="154" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
              {theme.labelShort}
            </text>
            <text x="154" y="127" textAnchor="middle" fill="#F8FAFC" fontSize="7.5" fontWeight="600" letterSpacing="1">
              {theme.subLabel}
            </text>
            <text x="154" y="176" textAnchor="middle" fill="#334155" fontSize="9" fontFamily="JetBrains Mono, monospace">
              NET {product.servingSize}{product.servingUnit}
            </text>
          </g>
        )}

        {theme.shape === 'cup' && (
          <g filter={`url(#shadow-${product.id})`}>
            <path
              d="M96 74 H224 L208 196 H112 Z"
              fill={`url(#foil-${product.id})`}
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <rect x="88" y="60" width="144" height="16" rx="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
            <path d="M101 104 H219 L213 156 H107 Z" fill={`url(#band-${product.id})`} />
            <text x="160" y="129" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
              {theme.labelShort}
            </text>
            <text x="160" y="145" textAnchor="middle" fill="#F8FAFC" fontSize="7.5" fontWeight="600" letterSpacing="1">
              {theme.subLabel}
            </text>
          </g>
        )}

        {/* Crisp Y2K corner registration crosshairs */}
        <path d="M16 26 V16 H26 M294 16 H304 V26 M16 214 V224 H26 M294 224 H304 V214" stroke={theme.secondary} strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
};
