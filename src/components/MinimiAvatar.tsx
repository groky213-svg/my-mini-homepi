import React from 'react';
import { MinimiConfig } from '../types';

interface MinimiAvatarProps {
  config: MinimiConfig;
  size?: 'sm' | 'md' | 'lg';
  showSpeechBubble?: boolean;
  onClick?: () => void;
}

export const MinimiAvatar: React.FC<MinimiAvatarProps> = ({
  config,
  size = 'md',
  showSpeechBubble = false,
  onClick
}) => {
  const pixelDimensions = {
    sm: { w: 56, h: 76 },
    md: { w: 84, h: 112 },
    lg: { w: 120, h: 160 }
  }[size];

  // Skin tones
  const skinColors: Record<string, string> = {
    light: '#ffe0bd',
    natural: '#f7c297',
    tan: '#d99767'
  };
  const skin = skinColors[config.skinTone] || '#ffe0bd';
  const blush = '#ff9999';

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center select-none ${onClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''}`}
    >
      {/* Retro Speech Bubble */}
      {showSpeechBubble && config.bubbleMessage && (
        <div className="absolute -top-12 z-20 max-w-[180px] bg-white border border-[#444] px-2 py-1 shadow-sm text-center text-xs text-slate-800 rounded-sm whitespace-pre-wrap leading-tight animate-bounce">
          <span className="font-pixel text-xs">{config.bubbleMessage}</span>
          {/* Arrow */}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-white" />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-[#444] -z-10" />
        </div>
      )}

      {/* Pixel Minimi SVG Character */}
      <svg
        width={pixelDimensions.w}
        height={pixelDimensions.h}
        viewBox="0 0 60 80"
        className="shape-rendering-crispEdges drop-shadow-sm"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Shadow */}
        <ellipse cx="30" cy="76" rx="16" ry="3.5" fill="#a0a0a0" opacity="0.4" />

        {/* Head Base */}
        <rect x="18" y="14" width="24" height="20" rx="3" fill={skin} stroke="#222" strokeWidth="1.2" />

        {/* Ears */}
        <rect x="15" y="20" width="3" height="6" fill={skin} stroke="#222" strokeWidth="1" />
        <rect x="42" y="20" width="3" height="6" fill={skin} stroke="#222" strokeWidth="1" />

        {/* Cheeks blush */}
        <rect x="20" y="25" width="4" height="2" fill={blush} opacity="0.8" />
        <rect x="36" y="25" width="4" height="2" fill={blush} opacity="0.8" />

        {/* Eyes & Expressions */}
        {config.moodExpression === 'wink' ? (
          <>
            <line x1="22" y1="23" x2="26" y2="23" stroke="#222" strokeWidth="2" strokeLinecap="round" />
            <circle cx="37" cy="23" r="2.2" fill="#222" />
            <circle cx="36" cy="22" r="0.8" fill="#fff" />
          </>
        ) : config.moodExpression === 'crying' ? (
          <>
            <line x1="22" y1="21" x2="26" y2="24" stroke="#222" strokeWidth="1.8" />
            <line x1="38" y1="21" x2="34" y2="24" stroke="#222" strokeWidth="1.8" />
            <rect x="22" y="25" width="2" height="6" fill="#60a5fa" />
            <rect x="36" y="25" width="2" height="6" fill="#60a5fa" />
          </>
        ) : config.moodExpression === 'cool' ? (
          <>
            <rect x="20" y="21" width="8" height="4" rx="1" fill="#111" />
            <rect x="32" y="21" width="8" height="4" rx="1" fill="#111" />
            <line x1="28" y1="22" x2="32" y2="22" stroke="#111" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <circle cx="23" cy="22" r="2.2" fill="#222" />
            <circle cx="22.2" cy="21.2" r="0.8" fill="#fff" />
            <circle cx="37" cy="22" r="2.2" fill="#222" />
            <circle cx="36.2" cy="21.2" r="0.8" fill="#fff" />
          </>
        )}

        {/* Mouth */}
        {config.moodExpression === 'happy' ? (
          <path d="M26 27 Q30 32 34 27 Z" fill="#d94343" stroke="#222" strokeWidth="0.8" />
        ) : config.moodExpression === 'crying' ? (
          <path d="M26 29 Q30 26 34 29" fill="none" stroke="#222" strokeWidth="1.2" />
        ) : (
          <path d="M27 27 Q30 29 33 27" fill="none" stroke="#222" strokeWidth="1.2" />
        )}

        {/* Hair Styles */}
        {config.hairStyle === 'classic_bob' && (
          <g fill={config.hairColor} stroke="#222" strokeWidth="1">
            <path d="M16 18 C16 9, 44 9, 44 18 C44 26, 42 30, 42 30 L40 20 L20 20 L18 30 Z" />
            <rect x="18" y="11" width="24" height="7" rx="2" />
          </g>
        )}
        {config.hairStyle === 'twintail' && (
          <g fill={config.hairColor} stroke="#222" strokeWidth="1">
            <path d="M16 16 C16 8, 44 8, 44 16 L40 20 L20 20 Z" />
            <path d="M13 18 Q8 26 10 34 Q14 34 16 24 Z" />
            <path d="M47 18 Q52 26 50 34 Q46 34 44 24 Z" />
            <circle cx="15" cy="19" r="2" fill="#ff4d88" />
            <circle cx="45" cy="19" r="2" fill="#ff4d88" />
          </g>
        )}
        {config.hairStyle === 'shaggy_y2k' && (
          <g fill={config.hairColor} stroke="#222" strokeWidth="1">
            <path d="M15 16 L19 9 L26 8 L34 8 L41 9 L45 16 L42 22 L38 18 L34 22 L30 18 L26 22 L22 18 L18 22 Z" />
            <path d="M14 20 L11 28 L15 26 L17 32 L20 25" />
            <path d="M46 20 L49 28 L45 26 L43 32 L40 25" />
          </g>
        )}
        {config.hairStyle === 'wavy_long' && (
          <g fill={config.hairColor} stroke="#222" strokeWidth="1">
            <path d="M16 16 C16 8, 44 8, 44 16 L42 36 Q38 38 38 32 L40 20 L20 20 L22 32 Q22 38 18 36 Z" />
          </g>
        )}
        {config.hairStyle === 'short_cut' && (
          <g fill={config.hairColor} stroke="#222" strokeWidth="1">
            <path d="M17 18 C17 10, 43 10, 43 18 L41 21 L19 21 Z" />
            <path d="M22 17 L25 21 L28 17 L31 21 L35 17" stroke="#222" strokeWidth="0.8" />
          </g>
        )}
        {config.hairStyle === 'cap_style' && (
          <g stroke="#222" strokeWidth="1">
            <path d="M16 16 C16 8, 44 8, 44 16 Z" fill="#3b82f6" />
            <path d="M14 16 L46 16 L52 18 L12 18 Z" fill="#1d4ed8" />
            <rect x="28" y="10" width="4" height="4" fill="#fff" />
          </g>
        )}

        {/* Neck */}
        <rect x="27" y="34" width="6" height="4" fill={skin} stroke="#222" strokeWidth="0.8" />

        {/* Torso & Top Clothing */}
        {config.top === 'pink_cardigan' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="20" y="38" width="20" height="18" rx="2" fill="#ff7597" />
            <rect x="26" y="38" width="8" height="18" fill="#fff" />
            <circle cx="30" cy="43" r="1" fill="#ff4d88" />
            <circle cx="30" cy="48" r="1" fill="#ff4d88" />
            <circle cx="30" cy="53" r="1" fill="#ff4d88" />
            {/* Arms */}
            <rect x="14" y="38" width="6" height="14" rx="2" fill="#ff7597" />
            <rect x="40" y="38" width="6" height="14" rx="2" fill="#ff7597" />
          </g>
        )}
        {config.top === 'denim_jacket' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="19" y="38" width="22" height="17" rx="2" fill="#2563eb" />
            <line x1="30" y1="38" x2="30" y2="55" stroke="#93c5fd" strokeWidth="1" />
            <rect x="22" y="42" width="4" height="4" fill="#1d4ed8" />
            <rect x="34" y="42" width="4" height="4" fill="#1d4ed8" />
            <rect x="13" y="38" width="6" height="14" rx="2" fill="#2563eb" />
            <rect x="41" y="38" width="6" height="14" rx="2" fill="#2563eb" />
          </g>
        )}
        {config.top === 'vintage_knit' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="19" y="38" width="22" height="18" rx="2" fill="#d97706" />
            <line x1="24" y1="38" x2="24" y2="56" stroke="#b45309" strokeDasharray="2,2" strokeWidth="1" />
            <line x1="36" y1="38" x2="36" y2="56" stroke="#b45309" strokeDasharray="2,2" strokeWidth="1" />
            <rect x="13" y="38" width="6" height="15" rx="2" fill="#d97706" />
            <rect x="41" y="38" width="6" height="15" rx="2" fill="#d97706" />
          </g>
        )}
        {config.top === 'retro_hoodie' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="19" y="37" width="22" height="19" rx="3" fill="#64748b" />
            <path d="M25 38 L30 45 L35 38" fill="none" stroke="#fff" strokeWidth="1.2" />
            <rect x="23" y="46" width="14" height="7" rx="1" fill="#475569" />
            <rect x="13" y="38" width="6" height="15" rx="2" fill="#64748b" />
            <rect x="41" y="38" width="6" height="15" rx="2" fill="#64748b" />
          </g>
        )}
        {config.top === 'school_look' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="20" y="38" width="20" height="17" rx="1" fill="#1e293b" />
            <polygon points="26,38 30,44 34,38" fill="#fff" />
            <polygon points="28,42 32,42 30,48" fill="#dc2626" />
            <rect x="14" y="38" width="6" height="14" rx="1" fill="#1e293b" />
            <rect x="40" y="38" width="6" height="14" rx="1" fill="#1e293b" />
          </g>
        )}
        {config.top === 'stripe_t' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="20" y="38" width="20" height="17" fill="#fff" />
            <line x1="20" y1="42" x2="40" y2="42" stroke="#dc2626" strokeWidth="2" />
            <line x1="20" y1="47" x2="40" y2="47" stroke="#dc2626" strokeWidth="2" />
            <line x1="20" y1="52" x2="40" y2="52" stroke="#dc2626" strokeWidth="2" />
            <rect x="14" y="38" width="6" height="14" rx="1" fill="#fff" />
            <rect x="40" y="38" width="6" height="14" rx="1" fill="#fff" />
          </g>
        )}

        {/* Hands */}
        <circle cx="17" cy="54" r="2.5" fill={skin} stroke="#222" strokeWidth="0.8" />
        <circle cx="43" cy="54" r="2.5" fill={skin} stroke="#222" strokeWidth="0.8" />

        {/* Bottom Clothing */}
        {config.bottom === 'pleated_skirt' && (
          <g stroke="#222" strokeWidth="1">
            <path d="M21 56 L39 56 L43 66 L17 66 Z" fill="#3b82f6" />
            <line x1="25" y1="56" x2="23" y2="66" stroke="#1d4ed8" strokeWidth="1" />
            <line x1="30" y1="56" x2="30" y2="66" stroke="#1d4ed8" strokeWidth="1" />
            <line x1="35" y1="56" x2="37" y2="66" stroke="#1d4ed8" strokeWidth="1" />
          </g>
        )}
        {config.bottom === 'cargo_pants' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="21" y="56" width="8" height="15" fill="#4d533c" />
            <rect x="31" y="56" width="8" height="15" fill="#4d533c" />
            <rect x="19" y="60" width="3" height="5" fill="#3a3f2d" />
            <rect x="38" y="60" width="3" height="5" fill="#3a3f2d" />
          </g>
        )}
        {config.bottom === 'wide_denim' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="21" y="55" width="8.5" height="16" fill="#3b82f6" />
            <rect x="30.5" y="55" width="8.5" height="16" fill="#3b82f6" />
            <line x1="30" y1="55" x2="30" y2="64" stroke="#1d4ed8" strokeWidth="1" />
          </g>
        )}
        {config.bottom === 'check_skirt' && (
          <g stroke="#222" strokeWidth="1">
            <path d="M21 55 L39 55 L42 65 L18 65 Z" fill="#991b1b" />
            <line x1="18" y1="60" x2="42" y2="60" stroke="#facc15" strokeWidth="1" />
            <line x1="26" y1="55" x2="26" y2="65" stroke="#facc15" strokeWidth="1" />
            <line x1="34" y1="55" x2="34" y2="65" stroke="#facc15" strokeWidth="1" />
          </g>
        )}
        {config.bottom === 'track_pants' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="21" y="56" width="8" height="15" fill="#0f172a" />
            <rect x="31" y="56" width="8" height="15" fill="#0f172a" />
            <line x1="21" y1="56" x2="21" y2="71" stroke="#fff" strokeWidth="1" />
            <line x1="39" y1="56" x2="39" y2="71" stroke="#fff" strokeWidth="1" />
          </g>
        )}

        {/* Legs & Shoes */}
        {config.bottom.includes('skirt') && (
          <>
            <rect x="23" y="66" width="4" height="5" fill={skin} stroke="#222" strokeWidth="0.8" />
            <rect x="33" y="66" width="4" height="5" fill={skin} stroke="#222" strokeWidth="0.8" />
          </>
        )}
        {/* Shoes */}
        <rect x="20" y="71" width="8" height="4" rx="1.5" fill="#1e1e1e" stroke="#222" strokeWidth="0.8" />
        <rect x="32" y="71" width="8" height="4" rx="1.5" fill="#1e1e1e" stroke="#222" strokeWidth="0.8" />

        {/* Accessories */}
        {config.accessory === 'headphones' && (
          <g stroke="#222" strokeWidth="1">
            <path d="M15 22 C13 7, 47 7, 45 22" fill="none" stroke="#ea580c" strokeWidth="2.5" />
            <rect x="13" y="19" width="4" height="7" rx="1.5" fill="#c2410c" />
            <rect x="43" y="19" width="4" height="7" rx="1.5" fill="#c2410c" />
          </g>
        )}
        {config.accessory === 'glasses' && (
          <g stroke="#1e293b" strokeWidth="1.2" fill="none">
            <rect x="20" y="21" width="7" height="5" rx="1" />
            <rect x="33" y="21" width="7" height="5" rx="1" />
            <line x1="27" y1="23" x2="33" y2="23" />
          </g>
        )}
        {config.accessory === 'retro_camera' && (
          <g stroke="#222" strokeWidth="0.8">
            <line x1="20" y1="39" x2="36" y2="49" stroke="#78350f" strokeWidth="1.5" />
            <rect x="32" y="47" width="9" height="7" rx="1" fill="#475569" />
            <circle cx="36.5" cy="50.5" r="2" fill="#94a3b8" />
          </g>
        )}
        {config.accessory === 'beanie' && (
          <g stroke="#222" strokeWidth="1">
            <path d="M17 17 C17 8, 43 8, 43 17 Z" fill="#475569" />
            <rect x="15" y="15" width="30" height="3" rx="1" fill="#334155" />
            <circle cx="30" cy="8" r="2" fill="#cbd5e1" />
          </g>
        )}
        {config.accessory === 'scarf' && (
          <g stroke="#222" strokeWidth="1">
            <rect x="22" y="34" width="16" height="5" rx="2" fill="#ef4444" />
            <path d="M32 37 L34 49 L30 49 Z" fill="#dc2626" />
          </g>
        )}
      </svg>
    </div>
  );
};
