import React from 'react';
import { motion } from 'framer-motion';
import type { FlowerVariant } from '../../types';

interface BotanicalFlowerProps {
  variant: FlowerVariant;
  color: string;
  bloomed: boolean;
  size?: number;
  className?: string;
  showStem?: boolean;
}

export const BotanicalFlower: React.FC<BotanicalFlowerProps> = ({
  variant,
  color,
  bloomed,
  size = 56,
  className,
  showStem = true,
}) => {
  const stemHeight = showStem ? (bloomed ? 44 : 18) : 0;

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 60 69"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Stem & leaves */}
      {showStem && (
        <g>
          <motion.path
            d={`M30 66 Q${variant === 'lavender' ? 29 : 31} ${66 - stemHeight * 0.5} 30 ${66 - stemHeight}`}
            stroke="#5D8461"
            strokeWidth={bloomed ? 2.4 : 2.1}
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {/* Left leaf */}
          <motion.path
            d={
              bloomed
                ? 'M30 56 C22 52 17 48 16 42 C23 43 27 47 30 53 Z'
                : 'M30 60 C24 58 20 55 19 50 C24 51 28 54 30 58 Z'
            }
            fill="#6E996E"
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
          />
          {/* Right leaf */}
          <motion.path
            d={
              bloomed
                ? 'M30 55 C38 51 43 46 44 41 C37 42 33 46 30 52 Z'
                : 'M30 59 C36 57 40 54 41 49 C36 50 32 53 30 57 Z'
            }
            fill="#567E59"
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
          />
        </g>
      )}

      {/* Closed sprout bud when pending */}
      {!bloomed && showStem && (
        <motion.g
          initial={{ scale: 0.85, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          <path
            d="M30 49 C26 46 26 41 30 37 C34 41 34 46 30 49 Z"
            fill={color}
            fillOpacity={0.8}
          />
          <path
            d="M30 50 C27 48 26 44 27 41 C29 44 30 47 30 50 Z"
            fill="#5D8461"
          />
        </motion.g>
      )}

      {/* Full Bloom */}
      {bloomed && (
        <motion.g
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{ transformOrigin: '30px 22px' }}
        >
          {variant === 'daisy' && (
            <g transform="translate(30,22)">
              {Array.from({ length: 10 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-10"
                  rx="3.4"
                  ry="8"
                  fill={i % 2 === 0 ? color : '#F2B880'}
                  fillOpacity={0.92}
                  transform={`rotate(${i * 36})`}
                />
              ))}
              <circle r="4.8" fill="#8C5936" />
              <circle cx="-1.3" cy="-1.2" r="1.3" fill="#F2D28B" fillOpacity="0.6" />
            </g>
          )}

          {variant === 'anemone' && (
            <g transform="translate(30,22)">
              {Array.from({ length: 6 }).map((_, i) => (
                <circle
                  key={i}
                  cx={Math.cos((i * Math.PI) / 3) * 8.5}
                  cy={Math.sin((i * Math.PI) / 3) * 8.5}
                  r="7.4"
                  fill={color}
                  fillOpacity={i % 2 === 0 ? 0.92 : 0.78}
                />
              ))}
              <circle r="4.8" fill="#3C365E" />
              <circle r="2.1" fill="#E8E4F8" />
            </g>
          )}

          {variant === 'lavender' && (
            <g transform="translate(30,24)">
              {[0, -5, -10, -15, -20].map((y, idx) => (
                <g key={y}>
                  <ellipse
                    cx={idx % 2 === 0 ? -3.4 : 3.4}
                    cy={y + 6}
                    rx={Math.max(2.6, 5 - idx * 0.45)}
                    ry={3.1}
                    fill={color}
                    fillOpacity={0.9 - idx * 0.06}
                  />
                  <ellipse
                    cx={idx % 2 === 0 ? 3.2 : -3.2}
                    cy={y + 4.5}
                    rx={Math.max(2.4, 4.5 - idx * 0.45)}
                    ry={2.9}
                    fill="#DCE7DD"
                    fillOpacity={0.82}
                  />
                </g>
              ))}
              <circle cx="0" cy="-16" r="2.6" fill={color} />
            </g>
          )}

          {variant === 'tulip' && (
            <g transform="translate(30,22)">
              <path
                d="M-11 2 C-12 -10 -4 -14 -4 -14 C-1 -8 0 -4 0 -4 C0 -4 1 -8 4 -14 C4 -14 12 -10 11 2 C10 10 5 13 0 13 C-5 13 -10 10 -11 2 Z"
                fill={color}
                fillOpacity={0.92}
              />
              <path
                d="M-6 2 C-6 -6 0 -15 0 -15 C0 -15 6 -6 6 2 C6 9 3 13 0 13 C-3 13 -6 9 -6 2 Z"
                fill="#F4C7B3"
                fillOpacity={0.62}
              />
            </g>
          )}

          {variant === 'cosmos' && (
            <g transform="translate(30,22)">
              {Array.from({ length: 8 }).map((_, i) => (
                <path
                  key={i}
                  d="M0 0 C-5 -6 -6 -13 0 -15 C6 -13 5 -6 0 0 Z"
                  fill={color}
                  fillOpacity={i % 2 === 0 ? 0.92 : 0.76}
                  transform={`rotate(${i * 45})`}
                />
              ))}
              <circle r="4.2" fill="#E8BA62" />
            </g>
          )}

          {variant === 'poppy' && (
            <g transform="translate(30,22)">
              {[0, 90, 180, 270].map((rot) => (
                <circle
                  key={rot}
                  cx="0"
                  cy="-7.5"
                  r="8.2"
                  fill={color}
                  fillOpacity={0.86}
                  transform={`rotate(${rot})`}
                />
              ))}
              <circle r="4.5" fill="#4B343A" />
              <circle r="1.8" fill="#E5C07B" />
            </g>
          )}

          {variant === 'marigold' && (
            <g transform="translate(30,22)">
              {Array.from({ length: 8 }).map((_, i) => (
                <circle
                  key={i}
                  cx={Math.cos((i * Math.PI) / 4) * 7.2}
                  cy={Math.sin((i * Math.PI) / 4) * 7.2}
                  r="6"
                  fill={i % 2 === 0 ? color : '#EBC67F'}
                  fillOpacity={0.9}
                />
              ))}
              <circle r="5" fill="#8C623F" />
            </g>
          )}

          {variant === 'bluebell' && (
            <g transform="translate(30,22)">
              <path
                d="M-9 -6 C-8 -13 8 -13 9 -6 C10 2 13 6 12 8 C8 9 4 7 0 9 C-4 7 -8 9 -12 8 C-13 6 -10 2 -9 -6 Z"
                fill={color}
                fillOpacity={0.92}
              />
              <ellipse cx="0" cy="8" rx="4" ry="2.4" fill="#DCECF8" fillOpacity="0.85" />
            </g>
          )}
        </motion.g>
      )}
    </svg>
  );
};

export const MiniFlowerBadge: React.FC<{
  color: string;
  bloomed: boolean;
  size?: number;
}> = ({ color, bloomed, size = 14 }) => {
  if (!bloomed) {
    return (
      <span
        className="inline-block rounded-full transition-colors"
        style={{
          width: Math.max(5, size * 0.42),
          height: Math.max(5, size * 0.42),
          backgroundColor: color,
          opacity: 0.48,
        }}
      />
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((rot) => (
        <circle
          key={rot}
          cx="9"
          cy="4.4"
          r="3.2"
          fill={color}
          transform={`rotate(${rot} 9 9)`}
        />
      ))}
      <circle cx="9" cy="9" r="2.1" fill="#FFF9EC" />
    </svg>
  );
};
