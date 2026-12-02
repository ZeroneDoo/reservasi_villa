interface GeometricCornerAccentProps {
  variant?: "card" | "hero" | "footer";
  className?: string;
}

export function GeometricCornerAccent({
  variant = "card",
  className = "",
}: GeometricCornerAccentProps) {
  if (variant === "hero") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      >
        <svg
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="vs-hero-diag" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-teal-tint)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--color-teal-primary)" stopOpacity="0.11" />
            </linearGradient>
            <linearGradient id="vs-hero-arc" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--color-teal-primary)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--color-teal-mist)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Bidang diagonal kanan terinspirasi referensi */}
          <polygon points="940,0 1440,0 1440,320 1120,320" fill="url(#vs-hero-diag)" />
          <polygon
            points="1130,0 1440,0 1440,320 1275,320"
            fill="var(--color-teal-tint)"
            fillOpacity="0.55"
          />

          {/* Lengkung seperempat lingkaran bertumpuk */}
          <circle cx="1360" cy="290" r="230" fill="url(#vs-hero-arc)" />
          <circle
            cx="1360"
            cy="290"
            r="165"
            stroke="var(--color-teal-primary)"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  if (variant === "footer") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-full max-w-[540px] overflow-hidden select-none ${className}`}
      >
        <svg
          viewBox="0 0 540 280"
          fill="none"
          preserveAspectRatio="xMaxYMax slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="vs-footer-diag" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-teal-mist)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--color-teal-tint)" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="vs-footer-arc" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--color-teal-primary)" stopOpacity="0.11" />
              <stop offset="100%" stopColor="var(--color-teal-tint)" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Bidang miring lembut di sisi kanan footer */}
          <polygon points="150,0 540,0 540,280 285,280" fill="url(#vs-footer-diag)" />
          {/* Lengkung geometris sudut kanan bawah */}
          <circle cx="470" cy="260" r="195" fill="url(#vs-footer-arc)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 right-0 w-[230px] overflow-hidden select-none sm:w-[300px] ${className}`}
    >
      <svg
        viewBox="0 0 300 200"
        fill="none"
        preserveAspectRatio="xMaxYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="vs-card-diag" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-teal-mist)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-teal-tint)" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="vs-card-arc" x1="15%" y1="85%" x2="95%" y2="15%">
            <stop offset="0%" stopColor="var(--color-teal-primary)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--color-teal-tint)" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Potongan diagonal miring dari atas ke kanan bawah */}
        <polygon points="75,0 300,0 300,200 168,200" fill="url(#vs-card-diag)" />
        {/* Lengkungan sudut kanan bawah yang berpotongan dengan bidang diagonal */}
        <circle cx="255" cy="188" r="136" fill="url(#vs-card-arc)" />
      </svg>
    </div>
  );
}