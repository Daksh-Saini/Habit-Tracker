import React from 'react';
import { motion } from 'framer-motion';

interface OrchardTreeSvgProps {
  stage: number; // 1..6 (Seed, Sprout, Small plant, Growing tree, Mature tree, Blooming garden)
  size?: number;
  waterRatio?: number; // 0..1 optional pond reflection
  className?: string;
}

export const OrchardTreeSvg: React.FC<OrchardTreeSvgProps> = ({
  stage,
  size = 240,
  waterRatio = 0.65,
  className,
}) => {
  const s = Math.max(1, Math.min(6, stage));

  return (
    <svg
      width={size}
      height={size * 0.92}
      viewBox="0 0 280 258"
      fill="none"
      className={className}
      aria-label={`Garden stage ${s}`}
    >
      <defs>
        <linearGradient id="orchard-grass-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9BC29E" />
          <stop offset="100%" stopColor="#729F75" />
        </linearGradient>
        <linearGradient id="orchard-grass-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#73A177" />
          <stop offset="100%" stopColor="#4F7B55" />
        </linearGradient>
        <linearGradient id="orchard-pond" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8DBAD6" />
          <stop offset="100%" stopColor="#B8D8EA" />
        </linearGradient>
      </defs>

      {/* Rolling ground hills */}
      <ellipse cx="140" cy="232" rx="134" ry="26" fill="url(#orchard-grass-back)" fillOpacity="0.6" />
      <ellipse cx="140" cy="238" rx="122" ry="18" fill="url(#orchard-grass-front)" />

      {/* Gentle hydration pond appearing at stage >= 3 */}
      {s >= 3 && (
        <ellipse
          cx="212"
          cy="236"
          rx={24 + waterRatio * 14}
          ry={7 + waterRatio * 2}
          fill="url(#orchard-pond)"
          fillOpacity={0.78}
        />
      )}

      {/* Shadow under tree/plant */}
      <ellipse cx="132" cy="236" rx={14 + s * 7} ry="6" fill="#325236" fillOpacity="0.22" />

      {/* STAGE 1: SEED */}
      {s === 1 && (
        <motion.g
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <ellipse cx="132" cy="228" rx="22" ry="7" fill="#7D5D42" />
          <path
            d="M132 225 C124 218 124 206 132 200 C140 206 140 218 132 225 Z"
            fill="#9C6E48"
          />
          <path d="M132 204 C135 198 138 197 140 198" stroke="#6E996E" strokeWidth="2.5" strokeLinecap="round" />
        </motion.g>
      )}

      {/* STAGE 2: SPROUT */}
      {s === 2 && (
        <motion.g
          className="animate-sway"
          style={{ transformOrigin: '132px 232px' }}
          initial={{ scaleY: 0.6, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
        >
          <path d="M132 232 Q130 204 132 178" stroke="#5B845E" strokeWidth="5" strokeLinecap="round" />
          <path d="M132 206 C106 196 98 176 108 166 C122 172 130 186 132 204 Z" fill="#79AB7B" />
          <path d="M132 194 C156 184 166 164 156 156 C142 162 134 176 132 192 Z" fill="#639666" />
          <circle cx="132" cy="176" r="5" fill="#F2BAC4" />
        </motion.g>
      )}

      {/* STAGE 3: SMALL PLANT */}
      {s === 3 && (
        <motion.g
          className="animate-sway"
          style={{ transformOrigin: '132px 232px' }}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <path d="M132 232 Q129 190 132 148" stroke="#7E593D" strokeWidth="7" strokeLinecap="round" />
          <path d="M131 190 Q106 176 98 158" stroke="#7E593D" strokeWidth="4" strokeLinecap="round" />
          <path d="M132 178 Q158 166 166 148" stroke="#7E593D" strokeWidth="4" strokeLinecap="round" />
          {/* Leaf clusters */}
          {[
            [102, 152, 22, '#6E9F72'],
            [162, 146, 22, '#5F8F63'],
            [132, 134, 28, '#82B584'],
            [118, 128, 18, '#A1CCA1'],
            [146, 132, 16, '#F2BAC4'],
          ].map(([cx, cy, r, fill], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} />
          ))}
        </motion.g>
      )}

      {/* STAGE 4, 5, 6: GROWING / MATURE / BLOOMING ORCHARD TREE */}
      {s >= 4 && (
        <motion.g
          className="animate-sway"
          style={{ transformOrigin: '132px 234px' }}
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          {/* Trunk & roots */}
          <path
            d="M114 236 C122 216 123 182 122 146 C121 124 118 112 104 94 L112 88 C122 102 128 114 132 124 C138 112 146 98 160 82 L168 88 C154 106 144 126 143 148 C142 182 144 216 154 236 Z"
            fill="#7D563B"
          />
          <path d="M124 164 Q98 148 76 128" stroke="#7D563B" strokeWidth="6" strokeLinecap="round" />
          <path d="M140 154 Q170 138 196 116" stroke="#7D563B" strokeWidth="6" strokeLinecap="round" />
          <path d="M132 132 Q128 102 124 74" stroke="#6E4A32" strokeWidth="5" strokeLinecap="round" />
          <path d="M134 126 Q152 96 172 72" stroke="#6E4A32" strokeWidth="4.5" strokeLinecap="round" />

          {/* Lush Green Foliage Canopy */}
          {[
            [80, 122, s >= 5 ? 32 : 25, '#5E9264'],
            [116, 86, s >= 5 ? 36 : 29, '#6EA372'],
            [156, 84, s >= 5 ? 38 : 30, '#5A8D61'],
            [192, 114, s >= 5 ? 34 : 26, '#71A675'],
            [134, 62, s >= 5 ? 34 : 26, '#7EB380'],
            [98, 108, 24, '#8BC08B'],
            [174, 98, 26, '#84BA86'],
            [138, 112, 28, '#5E9165'],
          ].map(([cx, cy, r, fill], idx) => (
            <circle key={idx} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} />
          ))}

          {/* Delicate Cherry / Orchard Blossoms (more abundant at stages 5 & 6!) */}
          {(s === 4
            ? [
                [84, 112, 14], [122, 68, 16], [164, 72, 15], [190, 104, 13], [142, 92, 11],
              ]
            : s === 5
              ? [
                  [72, 118, 16], [96, 88, 18], [128, 56, 20], [166, 62, 19],
                  [198, 102, 16], [156, 98, 16], [114, 106, 15], [88, 134, 12],
                  [184, 126, 13],
                ]
              : [
                  [66, 114, 18], [92, 82, 22], [128, 48, 24], [166, 56, 23],
                  [202, 98, 20], [156, 94, 19], [108, 102, 18], [84, 132, 15],
                  [188, 128, 16], [140, 74, 17], [122, 122, 13], [174, 78, 14],
                ]
          ).map(([cx, cy, r], i) => (
            <g key={`blossom-${i}`}>
              <circle cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? '#F3B4C2' : '#F9D1DA'} />
              <circle cx={cx - r * 0.28} cy={cy - r * 0.22} r={r * 0.48} fill="#FFF0F3" fillOpacity={0.68} />
            </g>
          ))}

          {/* Floating falling petals for stage >= 5 */}
          {s >= 5 &&
            [[54, 166], [218, 156], [98, 178], [178, 182], [68, 202]].map(([px, py], i) => (
              <ellipse
                key={i}
                cx={px}
                cy={py}
                rx="4.2"
                ry="2.2"
                fill="#F5BBC8"
                transform={`rotate(${i * 34} ${px} ${py})`}
                className="animate-float-slow"
                style={{ animationDelay: `${i * 0.6}s` }}
              />
            ))}

          {/* Ground wildflowers at stage 6 */}
          {s === 6 &&
            [[62, 232, '#E99574'], [86, 238, '#9A94D6'], [168, 238, '#F2BE5C'], [190, 232, '#DC8AA2']].map(
              ([fx, fy, c], i) => (
                <g key={i}>
                  <line x1={fx as number} y1={fy as number} x2={fx as number} y2={(fy as number) - 10} stroke="#4C7D53" strokeWidth="1.6" />
                  <circle cx={fx as number} cy={(fy as number) - 12} r="4.5" fill={c as string} />
                  <circle cx={fx as number} cy={(fy as number) - 12} r="1.8" fill="#FFF8DC" />
                </g>
              )
            )}
        </motion.g>
      )}
    </svg>
  );
};
