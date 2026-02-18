'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface Packet {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
}

interface NeuralBridgeProps {
  activePackets: Packet[];
}

/**
 * Visualizes neural data flow between agents using SVG paths and animated "packets".
 * Designed to overlay the DebateViewer.
 */
export function NeuralBridge({ activePackets }: NeuralBridgeProps) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <svg width="100%" height="100%" className="opacity-40">
        <defs>
          <filter id="packetGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        <AnimatePresence>
          {activePackets.map((packet) => (
            <motion.circle
              key={packet.id}
              initial={{ 
                cx: packet.from.x, 
                cy: packet.from.y,
                opacity: 0,
                r: 0
              }}
              animate={{ 
                cx: packet.to.x, 
                cy: packet.to.y,
                opacity: [0, 1, 1, 0],
                r: [0, 3, 3, 0]
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 1.2, 
                ease: "easeInOut"
              }}
              fill={packet.color}
              filter="url(#packetGlow)"
            />
          ))}
        </AnimatePresence>

        {/* Neural Synapse Lines (Faint connections) */}
        <AnimatePresence>
           {activePackets.map((packet) => (
             <motion.path
               key={`path-${packet.id}`}
               initial={{ pathLength: 0, opacity: 0 }}
               animate={{ pathLength: 1, opacity: 0.15 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.8 }}
               d={`M ${packet.from.x} ${packet.from.y} L ${packet.to.x} ${packet.to.y}`}
               stroke={packet.color}
               strokeWidth="1"
               fill="none"
               strokeDasharray="4 4"
             />
           ))}
        </AnimatePresence>
      </svg>
    </div>
  );
}
