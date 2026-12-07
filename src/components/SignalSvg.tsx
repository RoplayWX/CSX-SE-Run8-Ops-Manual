import React from 'react';
import { LampColor, LampSpec, SignalRenderVariant } from '../data/signals';

const LAMP_HEX: Record<LampColor, string> = {
  G: '#22c55e',
  Y: '#facc15',
  R: '#ef4444',
  W: '#f8fafc',
  D: '#334155',
};

const LAMP_STROKE: Record<LampColor, string> = {
  G: '#14532d',
  Y: '#713f12',
  R: '#7f1d1d',
  W: '#0f172a',
  D: '#64748b',
};

function LampCircle({
  cx,
  cy,
  r,
  lamp,
  animateFlash = true,
}: {
  cx: number;
  cy: number;
  r: number;
  lamp: LampSpec;
  animateFlash?: boolean;
}) {
  const fill = LAMP_HEX[lamp.color];
  const stroke = LAMP_STROKE[lamp.color];
  const rays = lamp.flashing
    ? [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = cx + Math.cos(rad) * (r + 2);
        const y1 = cy + Math.sin(rad) * (r + 2);
        const x2 = cx + Math.cos(rad) * (r + 6);
        const y2 = cy + Math.sin(rad) * (r + 6);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />;
      })
    : null;

  return (
    <g>
      {rays}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.4"
        className={lamp.flashing && animateFlash ? 'signal-lamp-flashing' : undefined}
      />
    </g>
  );
}

function PlaqueBox({ x, y, text }: { x: number; y: number; text: string }) {
  const isCircle = text === 'P' || text === 'C' || text === 'S' || text === 'G' || text === 'A' || text === 'C-circle' || text === 'N-circle';
  const label = text.replace('-circle', '');
  if (isCircle) {
    const fill = text === 'G' || text === 'P' ? '#fde047' : text === 'C-circle' || text === 'N-circle' || text === 'A' ? '#0f172a' : '#f8fafc';
    const textFill = fill === '#0f172a' ? '#ffffff' : '#0f172a';
    return (
      <g>
        <circle cx={x} cy={y} r={6.5} fill={fill} stroke="#0f172a" strokeWidth="1.3" />
        <text x={x} y={y + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill={textFill} fontFamily="IBM Plex Mono, monospace">
          {label}
        </text>
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 9} y={y - 5.5} width={18} height={11} rx={1.5} fill="#f8fafc" stroke="#0f172a" strokeWidth="1.3" />
      <text x={x} y={y + 2.8} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0f172a" fontFamily="IBM Plex Mono, monospace">
        {label}
      </text>
    </g>
  );
}

export function SignalVariantSvg({
  variant,
  compact = false,
  animateFlash = true,
}: {
  variant: SignalRenderVariant;
  compact?: boolean;
  animateFlash?: boolean;
}) {
  const height = compact ? 92 : 112;

  if (variant.kind === 'color-light') {
    const count = variant.lamps.length;
    const startY = count === 1 ? 26 : count === 2 ? 20 : 16;
    const stepY = 17;
    const lastLampY = startY + (count - 1) * stepY;

    return (
      <svg width={44} height={height} viewBox="0 0 44 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        {/* Mast & Base */}
        <line x1="22" y1={startY} x2="22" y2="104" stroke="currentColor" strokeWidth="2.4" />
        <line x1="14" y1="104" x2="30" y2="104" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />

        {/* Optional horizontal bar plate */}
        {variant.barPlate && (
          <rect x="14" y={lastLampY + 12} width="16" height="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        )}

        {/* Number plate */}
        {variant.numberPlate && (
          <rect x="13" y={lastLampY + 14} width="18" height="8" rx="1" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
        )}

        {/* Plaque */}
        {variant.plaque && <PlaqueBox x={22} y={lastLampY + 18} text={variant.plaque} />}

        {/* Limited Marker yellow triangle */}
        {variant.limitedMarker && (
          <polygon points="24,78 35,73 35,83" fill="#facc15" stroke="#0f172a" strokeWidth="1.2" />
        )}

        {/* Optional diagonal arrow mark */}
        {variant.arrowBadge && (
          <line x1="27" y1={startY - 3} x2="34" y2={startY - 10} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        )}

        {/* Rule footnote asterisk */}
        {variant.asterisk && (
          <text x="35" y={lastLampY + 21} fontSize="11" fontWeight="700" fill="currentColor" fontFamily="IBM Plex Mono, monospace">
            *
          </text>
        )}

        {/* Lamp housings */}
        {variant.lamps.map((lamp, idx) => (
          <LampCircle key={idx} cx={22} cy={startY + idx * stepY} r={6.4} lamp={lamp} animateFlash={animateFlash} />
        ))}
      </svg>
    );
  }

  if (variant.kind === 'dwarf-color') {
    const isTwo = variant.lamps.length === 2;
    const topY = isTwo ? 58 : 74;
    return (
      <svg width={40} height={height} viewBox="0 0 40 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        <line x1="20" y1={topY} x2="20" y2="104" stroke="currentColor" strokeWidth="2.4" />
        <line x1="12" y1="104" x2="28" y2="104" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        {variant.barPlate && (
          <rect x="12" y={topY - 14} width="16" height="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        )}
        {variant.numberPlate && (
          <rect x="11" y={topY - 15} width="18" height="7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        )}
        {variant.plaque && <PlaqueBox x={20} y={topY - 14} text={variant.plaque} />}
        {variant.lamps.map((lamp, idx) => (
          <LampCircle key={idx} cx={20} cy={topY + idx * 17} r={6.2} lamp={lamp} animateFlash={animateFlash} />
        ))}
      </svg>
    );
  }

  if (variant.kind === 'cpl') {
    const cy = variant.dwarf ? 82 : 42;
    const r = variant.dwarf ? 12 : 14;
    const dotOffset = variant.dwarf ? 5 : 6.2;

    const lampPositions: Array<[number, number]> =
      variant.center === 'G'
        ? [
            [26, cy - dotOffset],
            [26, cy + dotOffset],
          ]
        : variant.center === 'Y'
          ? [
              [26 + dotOffset * 0.7, cy - dotOffset * 0.7],
              [26 - dotOffset * 0.7, cy + dotOffset * 0.7],
            ]
          : variant.center === 'R'
            ? [
                [26 - dotOffset, cy],
                [26 + dotOffset, cy],
              ]
            : [
                [26 - dotOffset * 0.7, cy - dotOffset * 0.7],
                [26 + dotOffset * 0.7, cy + dotOffset * 0.7],
              ];

    return (
      <svg width={52} height={height} viewBox="0 0 52 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        {!variant.dwarf && (
          <>
            <line x1="26" y1="16" x2="26" y2="104" stroke="currentColor" strokeWidth="2.4" />
            <line x1="17" y1="104" x2="35" y2="104" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {variant.dwarf && (
          <rect x="14" y="92" width="24" height="12" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
        )}

        {/* Black CPL Target Disk */}
        <circle cx={26} cy={cy} r={r} fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
        {variant.centerFlashing &&
          [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={26 + Math.cos(rad) * (r + 1.5)}
                y1={cy + Math.sin(rad) * (r + 1.5)}
                x2={26 + Math.cos(rad) * (r + 5.5)}
                y2={cy + Math.sin(rad) * (r + 5.5)}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}

        {lampPositions.map(([lx, ly], i) => (
          <circle
            key={i}
            cx={lx}
            cy={ly}
            r={2.8}
            fill={LAMP_HEX[variant.center]}
            className={variant.centerFlashing && animateFlash ? 'signal-lamp-flashing' : undefined}
          />
        ))}

        {/* Top / Bottom / Side markers */}
        {variant.topMarker && (
          <g>
            <polyline points={`26,${cy - r} 26,${cy - r - 8} 15,${cy - r - 8}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
            <LampCircle cx={15} cy={cy - r - 8} r={3.6} lamp={variant.topMarker} animateFlash={animateFlash} />
          </g>
        )}
        {variant.bottomMarker && (
          <g>
            <line x1="17" y1={cy + r + 10} x2="26" y2={cy + r + 10} stroke="currentColor" strokeWidth="1.4" />
            <LampCircle cx={15} cy={cy + r + 10} r={3.6} lamp={variant.bottomMarker} animateFlash={animateFlash} />
          </g>
        )}
        {variant.sideMarker && (
          <g>
            {variant.sideMarker.position === 'top-right' && (
              <>
                <polyline points={`26,${cy - r} 26,${cy - r - 8} 38,${cy - r - 8}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
                <LampCircle cx={38} cy={cy - r - 8} r={3.6} lamp={variant.sideMarker.lamp} animateFlash={animateFlash} />
              </>
            )}
            {variant.sideMarker.position === 'bottom-right' && (
              <>
                <line x1="26" y1={cy + r + 9} x2="38" y2={cy + r + 9} stroke="currentColor" strokeWidth="1.4" />
                <LampCircle cx={38} cy={cy + r + 9} r={3.6} lamp={variant.sideMarker.lamp} animateFlash={animateFlash} />
              </>
            )}
            {variant.sideMarker.position === 'bottom-left' && (
              <>
                <line x1="15" y1={cy + r + 9} x2="26" y2={cy + r + 9} stroke="currentColor" strokeWidth="1.4" />
                <LampCircle cx={15} cy={cy + r + 9} r={3.6} lamp={variant.sideMarker.lamp} animateFlash={animateFlash} />
              </>
            )}
          </g>
        )}
        {variant.limitedMarker && (
          <polygon points="28,74 39,69 39,79" fill="#facc15" stroke="#0f172a" strokeWidth="1.2" />
        )}
        {variant.numberPlate && (
          <rect x="17" y={cy + r + 10} width="18" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        )}
        {variant.plaque === 'G' && <PlaqueBox x={26} y={cy + r + 14} text="G" />}
      </svg>
    );
  }

  if (variant.kind === 'prr') {
    const renderPrrHead = (
      cx: number,
      cy: number,
      aspect: string,
      flashing?: boolean
    ) => {
      if (aspect === 'none') return null;
      if (aspect === 'dot-y' || aspect === 'dot-w') {
        return (
          <circle
            cx={cx}
            cy={cy}
            r={3.2}
            fill={aspect === 'dot-y' ? '#facc15' : '#f8fafc'}
            stroke="#0f172a"
            strokeWidth="1.2"
          />
        );
      }
      const color =
        aspect === 'vert-g'
          ? '#22c55e'
          : aspect === 'horiz-r'
            ? '#ef4444'
            : aspect === 'diag-w'
              ? '#f8fafc'
              : '#facc15';

      const coords: Array<[number, number]> =
        aspect === 'vert-g' || aspect === 'vert-y'
          ? [
              [cx, cy - 6.5],
              [cx, cy],
              [cx, cy + 6.5],
            ]
          : aspect === 'horiz-r' || aspect === 'horiz-y'
            ? [
                [cx - 6.5, cy],
                [cx, cy],
                [cx + 6.5, cy],
              ]
            : [
                [cx - 5.5, cy + 5.5],
                [cx, cy],
                [cx + 5.5, cy - 5.5],
              ];

      return (
        <g>
          <circle cx={cx} cy={cy} r={12.5} fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          {flashing &&
            [0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={cx + Math.cos(rad) * 14}
                  y1={cy + Math.sin(rad) * 14}
                  x2={cx + Math.cos(rad) * 18}
                  y2={cy + Math.sin(rad) * 18}
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              );
            })}
          {coords.map(([lx, ly], idx) => (
            <circle
              key={idx}
              cx={lx}
              cy={ly}
              r={2.4}
              fill={color}
              className={flashing && animateFlash ? 'signal-lamp-flashing' : undefined}
            />
          ))}
        </g>
      );
    };

    const upperY = variant.dwarf ? 82 : 28;
    return (
      <svg width={48} height={height} viewBox="0 0 48 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        {!variant.dwarf && (
          <>
            <line x1="24" y1="28" x2="24" y2="104" stroke="currentColor" strokeWidth="2.4" />
            <line x1="15" y1="104" x2="33" y2="104" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {variant.dwarf && <line x1="16" y1="102" x2="32" y2="102" stroke="currentColor" strokeWidth="2.4" />}
        {renderPrrHead(24, upperY, variant.upper, variant.upperFlashing)}
        {!variant.dwarf && variant.lower && renderPrrHead(24, 58, variant.lower, variant.lowerFlashing)}
        {variant.limitedMarker && (
          <polygon points="26,78 37,73 37,83" fill="#facc15" stroke="#0f172a" strokeWidth="1.2" />
        )}
        {variant.numberPlate && (
          <rect x="15" y="76" width="18" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        )}
        {variant.plaque && <PlaqueBox x={24} y={78} text={variant.plaque} />}
      </svg>
    );
  }

  if (variant.kind === 'semaphore') {
    return (
      <svg width={56} height={height} viewBox="0 0 56 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        <line x1="18" y1="20" x2="18" y2="104" stroke="currentColor" strokeWidth="2.5" />
        <line x1="10" y1="104" x2="26" y2="104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        {/* Pointed fishtail yellow blade at 45 deg up-right */}
        <g transform="translate(18, 28) rotate(-40)">
          <polygon points="0,-5 28,-5 34,0 28,5 0,5" fill="#facc15" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="22" y1="-4.5" x2="22" y2="4.5" stroke="#0f172a" strokeWidth="1.4" />
        </g>
        <circle cx="18" cy="28" r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
        {variant.numberPlate && (
          <rect x="9" y="64" width="18" height="9" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
        )}
      </svg>
    );
  }

  if (variant.kind === 'diagram') {
    if (variant.diagramType === 'doll-arms' || variant.diagramType === 'conrail-doll') {
      return (
        <svg width={120} height={height} viewBox="0 0 120 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
          {/* Mast + Doll Arm */}
          <line x1="28" y1="24" x2="28" y2="86" stroke="currentColor" strokeWidth="2.2" />
          <line x1="28" y1="68" x2="46" y2="68" stroke="currentColor" strokeWidth="2" />
          <line x1="46" y1="42" x2="46" y2="68" stroke="currentColor" strokeWidth="2" />
          <circle cx="46" cy="40" r="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="28" cy="22" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          {/* Tracks */}
          <line x1="16" y1="98" x2="42" y2="98" stroke="#64748b" strokeWidth="2" />
          <line x1="56" y1="98" x2="82" y2="98" stroke="#64748b" strokeWidth="2" />
          <line x1="88" y1="98" x2="114" y2="98" stroke="currentColor" strokeWidth="2.5" />
          {/* Governing arrow to right track */}
          <line x1="34" y1="26" x2="98" y2="92" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 2" />
          <text x="58" y="42" fontSize="7.5" fill="#38bdf8" fontWeight="700">BLUE</text>
        </svg>
      );
    }
    return (
      <svg width={120} height={height} viewBox="0 0 120 112" aria-hidden="true" className="shrink-0 text-slate-900 dark:text-slate-200">
        {/* Bracket mast */}
        <line x1="60" y1="54" x2="60" y2="88" stroke="currentColor" strokeWidth="2.4" />
        <line x1="34" y1="54" x2="86" y2="54" stroke="currentColor" strokeWidth="2.2" />
        <line x1="34" y1="24" x2="34" y2="54" stroke="currentColor" strokeWidth="2" />
        <line x1="86" y1="24" x2="86" y2="54" stroke="currentColor" strokeWidth="2" />
        <circle cx="34" cy="24" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="86" cy="24" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        {/* Two tracks */}
        <line x1="18" y1="98" x2="48" y2="98" stroke="currentColor" strokeWidth="2.4" />
        <line x1="72" y1="98" x2="102" y2="98" stroke="currentColor" strokeWidth="2.4" />
        <line x1="34" y1="32" x2="34" y2="92" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
        <line x1="86" y1="32" x2="86" y2="92" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
      </svg>
    );
  }

  // Roadway Signs & Markers
  return (
    <svg width={96} height={height} viewBox="0 0 96 112" aria-hidden="true" className="shrink-0">
      {variant.signType === 'distant-d' && (
        <g>
          <circle cx="30" cy="56" r="18" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="30" y="63" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f172a">D</text>
          <rect x="54" y="38" width="32" height="36" rx="2" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="70" y="63" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f172a">D</text>
        </g>
      )}
      {variant.signType === 'delay-in-block' && (
        <g>
          <rect x="14" y="20" width="22" height="72" rx="2" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="25" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">D</text>
          <text x="25" y="60" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">I</text>
          <text x="25" y="80" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">B</text>
          <rect x="44" y="44" width="44" height="24" rx="2" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="66" y="61" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">D I B</text>
        </g>
      )}
      {variant.signType === 'app-marker' && (
        <g>
          <circle cx="48" cy="56" r="24" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <text x="48" y="63" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a" fontFamily="Outfit, sans-serif">APP</text>
        </g>
      )}
      {variant.signType === 'perm-reduce-speed' && (
        <g>
          <polygon points="28,32 48,52 28,72 8,52" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="28" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">45</text>
          <circle cx="70" cy="52" r="19" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <text x="70" y="49" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">60</text>
          <line x1="56" y1="52" x2="84" y2="52" stroke="#0f172a" strokeWidth="1.6" />
          <text x="70" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">45</text>
        </g>
      )}
      {variant.signType === 'perm-end-restriction' && (
        <g>
          <polygon points="28,34 48,54 28,74 8,54" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
          <circle cx="70" cy="54" r="18" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
        </g>
      )}
      {variant.signType === 'temp-reduce-speed' && (
        <rect x="20" y="34" width="56" height="44" rx="3" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
      )}
      {variant.signType === 'temp-end-restriction' && (
        <rect x="20" y="34" width="56" height="44" rx="3" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
      )}
      {variant.signType === 'warning-sign' && (
        <g>
          <rect x="20" y="34" width="56" height="44" rx="3" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
          <line x1="28" y1="68" x2="68" y2="44" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
          <line x1="28" y1="68" x2="68" y2="44" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {variant.signType === 'conditional-stop' && (
        <rect x="20" y="34" width="56" height="44" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="2" />
      )}
      {variant.signType === 'twc-station' && (
        <g>
          <rect x="14" y="36" width="68" height="40" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="14" y="36" width="68" height="8" fill="#fde047" stroke="#0f172a" strokeWidth="1" />
          <rect x="14" y="68" width="68" height="8" fill="#ef4444" stroke="#0f172a" strokeWidth="1" />
          <text x="48" y="61" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a" fontFamily="Outfit, sans-serif">JOVET</text>
        </g>
      )}
    </svg>
  );
}
