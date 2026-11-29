import { useState } from 'react';
import {
  analyzeTermVisualTraits,
  type TermVisualTraits,
} from '../utils/vocabVisuals';
import type { SpecialtyId } from '../types/medical';

interface VocabIllustrationProps {
  term: string;
  specialty: SpecialtyId;
  imageUrl?: string;
  size?: 'sm' | 'lg';
}

function ArchetypeSvgContent({ traits }: { traits: TermVisualTraits }) {
  const { archetype, accentHex, secondaryHex, laterality, acuity, severityLevel, seedHash } =
    traits;

  const shiftX = ((seedHash % 7) - 3) * 1.5;
  const waveAmp = severityLevel === 3 ? 16 : severityLevel === 2 ? 11 : 7;
  const leftOpacity = laterality === 'right' ? 0.35 : 1;
  const rightOpacity = laterality === 'left' ? 0.35 : 1;

  switch (archetype) {
    case 'ecg-ischemia':
    case 'ecg-rhythm': {
      const freq = archetype === 'ecg-rhythm' ? 3 : 2;
      const stLift = archetype === 'ecg-ischemia' ? -10 : 0;
      return (
        <>
          <path d="M12 30 H148 M12 60 H148 M12 90 H148 M40 16 V104 M80 16 V104 M120 16 V104" stroke="#E2E8F0" strokeWidth="1" />
          <path
            d={
              freq === 3
                ? `M10 66 H28 L34 ${66 - waveAmp} L40 76 L46 ${66 + stLift} H62 L68 ${66 - waveAmp} L74 78 L80 ${66 + stLift} H98 L104 ${66 - waveAmp} L110 76 L116 ${66 + stLift} H150`
                : `M10 68 H38 L46 62 L52 74 L58 ${44 - waveAmp} L65 78 L72 ${58 + stLift} Q84 ${54 + stLift} 94 68 H150`
            }
            fill="none"
            stroke={accentHex}
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={60 + shiftX} cy={52 + stLift} r="4" fill={secondaryHex} />
        </>
      );
    }

    case 'heart-valve':
      return (
        <>
          <path
            d="M52 34 C38 34, 34 54, 46 72 C56 86, 72 96, 80 102 C88 96, 104 86, 114 72 C126 54, 122 34, 108 34 C96 34, 86 42, 80 48 C74 42, 64 34, 52 34 Z"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.5"
          />
          <line x1="80" y1="48" x2="80" y2="96" stroke={accentHex} strokeWidth="2" />
          <path d="M54 62 Q66 56 76 62" fill="none" stroke={secondaryHex} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M84 62 Q94 56 106 62" fill="none" stroke={secondaryHex} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M64 40 V54 M96 40 V54" stroke={secondaryHex} strokeWidth="2" strokeDasharray="3 2" />
        </>
      );

    case 'vascular-lumen':
      return (
        <>
          <path d="M18 44 Q80 38 142 44 M18 76 Q80 82 142 76" fill="none" stroke={accentHex} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx={78 + shiftX} cy="60" rx={14 + severityLevel * 3} ry="10" fill={secondaryHex} fillOpacity="0.25" stroke={secondaryHex} strokeWidth="2" />
          <path d="M26 60 H54 M106 60 H134" stroke={accentHex} strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
        </>
      );

    case 'lung-pleura':
    case 'lung-alveoli':
      return (
        <>
          <path d="M80 18 V44 M80 44 L62 56 M80 44 L98 56" stroke={accentHex} strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M66 30 C44 32, 34 56, 36 86 C38 96, 56 96, 72 88 L72 34 Z"
            fill="#FFFFFF"
            fillOpacity={leftOpacity}
            stroke={accentHex}
            strokeWidth="2.4"
            strokeOpacity={leftOpacity}
          />
          <path
            d="M94 30 C116 32, 126 56, 124 86 C122 96, 104 96, 88 88 L88 34 Z"
            fill="#FFFFFF"
            fillOpacity={rightOpacity}
            stroke={accentHex}
            strokeWidth="2.4"
            strokeOpacity={rightOpacity}
          />
          {archetype === 'lung-pleura' ? (
            <path d="M92 38 C108 42, 114 62, 110 82" fill="none" stroke={secondaryHex} strokeWidth="2.5" strokeDasharray="3 3" />
          ) : (
            <circle cx={laterality === 'right' ? 106 : 54} cy={66 + shiftX} r={6 + severityLevel * 2} fill={secondaryHex} fillOpacity="0.3" stroke={secondaryHex} strokeWidth="2" />
          )}
        </>
      );

    case 'brain-cortex':
    case 'nerve-pathway':
      return (
        <>
          <path
            d="M44 68 C34 52, 46 28, 76 26 C108 24, 124 44, 118 68 C114 82, 98 86, 86 84 L82 102 H68 L70 84 C54 84, 48 76, 44 68 Z"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.4"
          />
          <path d="M60 44 Q78 38 94 48 M56 62 Q76 56 98 64" fill="none" stroke={secondaryHex} strokeWidth="2" strokeLinecap="round" />
          {archetype === 'nerve-pathway' ? (
            <path d="M75 84 V108 M75 94 L106 106 M75 94 L44 106" stroke={secondaryHex} strokeWidth="2.4" strokeLinecap="round" />
          ) : (
            <circle cx={laterality === 'right' ? 92 : 66} cy={48 + shiftX} r={6 + severityLevel * 2} fill={secondaryHex} fillOpacity="0.3" stroke={secondaryHex} strokeWidth="2" />
          )}
        </>
      );

    case 'eye-cranial':
      return (
        <>
          <path d="M24 60 Q80 24 136 60 Q80 96 24 60 Z" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.5" />
          <circle cx={80 + shiftX} cy="60" r="16" fill="none" stroke={secondaryHex} strokeWidth="2.5" />
          <circle cx={80 + shiftX} cy="60" r="6" fill={accentHex} />
        </>
      );

    case 'peds-airway':
    case 'peds-growth':
      return (
        <>
          <path d="M24 94 H136 M24 24 V94" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <path d="M30 82 Q66 68 94 46 T132 26" fill="none" stroke={secondaryHex} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M30 88 Q68 78 96 60 T132 42" fill="none" stroke={accentHex} strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={94 + shiftX} cy="46" r="4.5" fill={accentHex} />
        </>
      );

    case 'obgyn-fetal':
    case 'obgyn-uterus':
      return (
        <>
          <path
            d="M52 38 C52 26, 108 26, 108 38 C108 58, 94 74, 86 90 H74 C66 74, 52 58, 52 38 Z"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.4"
          />
          <path d="M52 38 C38 34, 30 40, 28 48 M108 38 C122 34, 130 40, 132 48" fill="none" stroke={secondaryHex} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="80" cy={52 + shiftX} r={10 + severityLevel} fill={secondaryHex} fillOpacity="0.18" stroke={secondaryHex} strokeWidth="2" />
        </>
      );

    case 'gi-liver':
      return (
        <>
          <path
            d="M38 42 C72 28, 126 34, 124 56 C122 72, 90 78, 62 74 C44 72, 32 58, 38 42 Z"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.5"
          />
          <ellipse cx={86 + shiftX} cy="78" rx="12" ry="7" fill={secondaryHex} fillOpacity="0.25" stroke={secondaryHex} strokeWidth="2" />
        </>
      );

    case 'gi-stomach':
      return (
        <>
          <path
            d="M52 22 V40 C52 54, 42 72, 56 88 C72 102, 106 92, 108 72 C110 58, 92 54, 82 50 C72 46, 70 36, 70 22"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx={84 + shiftX} cy="74" r={5 + severityLevel} fill={secondaryHex} fillOpacity="0.3" stroke={secondaryHex} strokeWidth="2" />
        </>
      );

    case 'renal-kidney':
      return (
        <>
          <path
            d="M58 30 C40 30, 34 48, 38 64 C42 80, 56 86, 64 76 C68 70, 62 60, 66 52 C70 42, 68 30, 58 30 Z"
            fill="#FFFFFF"
            fillOpacity={leftOpacity}
            stroke={accentHex}
            strokeWidth="2.4"
            strokeOpacity={leftOpacity}
          />
          <path
            d="M102 30 C120 30, 126 48, 122 64 C118 80, 104 86, 96 76 C92 70, 98 60, 94 52 C90 42, 92 30, 102 30 Z"
            fill="#FFFFFF"
            fillOpacity={rightOpacity}
            stroke={secondaryHex}
            strokeWidth="2.4"
            strokeOpacity={rightOpacity}
          />
          <path d="M64 62 Q72 80 72 100 M96 62 Q88 80 88 100" fill="none" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case 'endocrine-thyroid':
      return (
        <>
          <path
            d="M72 40 C64 22, 42 26, 44 50 C46 68, 64 72, 74 58 H86 C96 72, 114 68, 116 50 C118 26, 96 22, 88 40 Z"
            fill="#FFFFFF"
            stroke={accentHex}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M30 94 Q62 78 80 88 T130 78" fill="none" stroke={secondaryHex} strokeWidth="2.4" strokeLinecap="round" />
        </>
      );

    case 'ortho-joint':
      return (
        <>
          <path d="M56 22 L68 48 C64 56, 72 60, 80 58 C88 60, 96 56, 92 48 L104 22" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M58 98 L68 72 C66 66, 74 64, 80 65 C86 64, 94 66, 92 72 L102 98" fill="#FFFFFF" stroke={secondaryHex} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="48" y1="62" x2="112" y2="62" stroke={accentHex} strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      );

    case 'radiology-slice':
      return (
        <>
          <rect x="28" y="18" width="104" height="84" rx="8" fill={accentHex} />
          <ellipse cx="80" cy="60" rx="36" ry="28" fill="none" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx={64} cy="60" rx="12" ry="18" fill="#FFFFFF" fillOpacity="0.16" stroke="#94A3B8" strokeWidth="1.5" />
          <ellipse cx={96} cy="60" rx="12" ry="18" fill="#FFFFFF" fillOpacity="0.16" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx={laterality === 'right' ? 96 : 64} cy={58 + shiftX} r={4 + severityLevel} fill={secondaryHex} />
        </>
      );

    case 'lab-assay':
      return (
        <>
          <rect x="34" y="24" width="16" height="68" rx="8" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.2" />
          <rect x="72" y="24" width="16" height="68" rx="8" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.2" />
          <rect x="110" y="24" width="16" height="68" rx="8" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.2" />
          <rect x="36" y={54 - severityLevel * 6} width="12" height={36 + severityLevel * 6} rx="6" fill={secondaryHex} fillOpacity="0.7" />
          <rect x="74" y={62 - ((seedHash % 3) * 6)} width="12" height={28 + ((seedHash % 3) * 6)} rx="6" fill={accentHex} fillOpacity="0.75" />
          <rect x="112" y="48" width="12" height="42" rx="6" fill={secondaryHex} fillOpacity="0.5" />
          <line x1="22" y1="78" x2="138" y2="78" stroke="#94A3B8" strokeWidth="2" />
        </>
      );

    case 'shock-monitor':
      return (
        <>
          <rect x="24" y="22" width="112" height="76" rx="8" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.4" />
          <path d="M32 54 H50 L58 34 L66 72 L74 44 L82 54 H128" fill="none" stroke={secondaryHex} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 82 H126" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="34" y="76" width={26 * severityLevel} height="6" rx="2" fill={accentHex} />
        </>
      );

    case 'surgery-procedure':
    default:
      return (
        <>
          <rect x="26" y="24" width="108" height="72" rx="8" fill="#FFFFFF" stroke={accentHex} strokeWidth="2.2" />
          <path d="M44 60 Q80 42 116 60" fill="none" stroke={secondaryHex} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M56 50 V66 M72 46 V64 M88 46 V64 M104 50 V66" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
        </>
      );
  }
}

export function VocabIllustration({
  term,
  specialty,
  imageUrl,
  size = 'sm',
}: VocabIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const traits = analyzeTermVisualTraits(term, specialty);

  const containerSize =
    size === 'lg'
      ? 'w-52 sm:w-60 aspect-[4/3] mx-auto'
      : 'w-24 sm:w-28 aspect-[4/3] shrink-0';

  // Unique subtle acuity/severity indicator bar inside SVG corner
  const acuityLabel =
    traits.acuity === 'acute'
      ? 'CẤP'
      : traits.acuity === 'chronic'
      ? 'MẠN'
      : traits.acuity === 'recurrent'
      ? 'TÁI'
      : traits.acuity === 'procedural'
      ? 'CLS'
      : '';

  return (
    <div
      className={`${containerSize} rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center relative`}
      style={{ backgroundColor: traits.bgHex }}
    >
      {imageUrl && !imgFailed ? (
        <img
          src={imageUrl}
          alt={term}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 160 120" className="w-full h-full" aria-hidden="true">
          <rect width="160" height="120" fill={traits.bgHex} />
          <ArchetypeSvgContent traits={traits} />
          {/* Severity level calibration bars (top-left) */}
          <g transform="translate(10, 10)">
            {[1, 2, 3].map((lvl) => (
              <rect
                key={lvl}
                x={(lvl - 1) * 7}
                y={0}
                width="5"
                height="4"
                rx="1"
                fill={lvl <= traits.severityLevel ? traits.accentHex : '#CBD5E1'}
              />
            ))}
          </g>
          {/* Acuity tag in mono inside SVG if present */}
          {acuityLabel && (
            <text
              x="148"
              y="16"
              textAnchor="end"
              fontSize="9"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
              fill={traits.accentHex}
            >
              {acuityLabel}
            </text>
          )}
        </svg>
      )}
    </div>
  );
}
