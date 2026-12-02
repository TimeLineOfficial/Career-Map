import React from "react";

interface CareerMapLogoProps {
  className?: string;
  size?: number;
}

/**
 * CareerMap Constellation Logo — crisp high-contrast geometric vector artwork
 */
export default function CareerMapLogo({ className = "h-9 w-9", size = 36 }: CareerMapLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="CareerMap Logo"
    >
      <defs>
        <linearGradient id="cmCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>

        <linearGradient id="cmNodeTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>

        <linearGradient id="cmNodeTR" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient id="cmNodeBR" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>

        <linearGradient id="cmNodeBL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        <linearGradient id="cmNodeTL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Sharp Shield Tile */}
      <rect width="100" height="100" rx="24" fill="#0F172A" />
      <rect
        x="1.5"
        y="1.5"
        width="97"
        height="97"
        rx="22.5"
        stroke="url(#cmCoreGrad)"
        strokeWidth="2.5"
        strokeOpacity="0.85"
      />

      {/* Crisp Constellation Orbit Ring */}
      <circle
        cx="50"
        cy="50"
        r="31"
        stroke="#94A3B8"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      {/* Crisp Thick Connecting Vector Spokes */}
      <g strokeWidth="4.2" strokeLinecap="round">
        <line x1="50" y1="50" x2="50" y2="19" stroke="url(#cmNodeTop)" />
        <line x1="50" y1="50" x2="80" y2="40" stroke="url(#cmNodeTR)" />
        <line x1="50" y1="50" x2="69" y2="79" stroke="url(#cmNodeBR)" />
        <line x1="50" y1="50" x2="31" y2="79" stroke="url(#cmNodeBL)" />
        <line x1="50" y1="50" x2="20" y2="40" stroke="url(#cmNodeTL)" />
      </g>

      {/* Outer Satellite Nodes (No blur, sharp contrasting inner cores) */}
      <circle cx="50" cy="19" r="9.2" fill="url(#cmNodeTop)" />
      <circle cx="50" cy="19" r="3.8" fill="#FFFFFF" />

      <circle cx="80" cy="40" r="9.2" fill="url(#cmNodeTR)" />
      <circle cx="80" cy="40" r="3.8" fill="#FFFFFF" />

      <circle cx="69" cy="79" r="9.2" fill="url(#cmNodeBR)" />
      <circle cx="69" cy="79" r="3.8" fill="#FFFFFF" />

      <circle cx="31" cy="79" r="9.2" fill="url(#cmNodeBL)" />
      <circle cx="31" cy="79" r="3.8" fill="#FFFFFF" />

      <circle cx="20" cy="40" r="9.2" fill="url(#cmNodeTL)" />
      <circle cx="20" cy="40" r="3.8" fill="#FFFFFF" />

      {/* Crisp Center Hub */}
      <circle cx="50" cy="50" r="15" fill="#0F172A" />
      <circle cx="50" cy="50" r="13.5" fill="url(#cmCoreGrad)" />
      <circle cx="50" cy="50" r="6" fill="#FFFFFF" />
    </svg>
  );
}
