/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sliders, Sparkles, Activity } from 'lucide-react';
import { EqualizerBand } from '../types';
import { translations } from '../utils/translations';

interface EqualizerPanelProps {
  bands: EqualizerBand[];
  onBandChange: (index: number, gain: number) => void;
  onPresetSelect: (presetName: string) => void;
  lang: 'en' | 'bn';
}

const PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0],
  'Bass Boost': [8, 4, 0, 0, -2],
  Vocal: [-3, 0, 5, 4, 1],
  Pop: [3, 2, -1, 2, 4],
  Rock: [5, 3, -2, 1, 5],
  Classical: [4, 2, 0, 2, 3],
};

export default function EqualizerPanel({ bands, onBandChange, onPresetSelect, lang }: EqualizerPanelProps) {
  const t = translations[lang];
  const [activePreset, setActivePreset] = useState<string>('Flat');

  const handlePresetClick = (name: string) => {
    setActivePreset(name);
    onPresetSelect(name);
  };

  return (
    <div className="bg-neutral-850 border border-neutral-800/80 rounded-3xl p-5 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-violet-400" />
          <h4 className="text-sm font-semibold text-neutral-200 tracking-tight">
            {t.equalizer}
          </h4>
        </div>
        <div className="flex items-center space-x-1">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-neutral-400">{activePreset}</span>
        </div>
      </div>

      {/* Preset Pills */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(PRESETS).map((name) => (
          <button
            key={name}
            onClick={() => handlePresetClick(name)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              activePreset === name
                ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-750 hover:text-neutral-200'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* 5-Band Sliders */}
      <div className="grid grid-cols-5 gap-3 h-48 pt-2">
        {bands.map((band, idx) => (
          <div key={band.frequency} className="flex flex-col items-center justify-between h-full group">
            <span className="text-[10px] font-mono text-neutral-400 group-hover:text-violet-400 transition-colors">
              {band.gain > 0 ? `+${band.gain}` : band.gain}dB
            </span>

            {/* Slider track container */}
            <div className="relative flex-1 w-6 flex justify-center py-2">
              <input
                type="range"
                min="-12"
                max="12"
                step="1"
                value={band.gain}
                onChange={(e) => {
                  onBandChange(idx, Number(e.target.value));
                  setActivePreset('Custom');
                }}
                className="accent-violet-500 h-full w-2 rounded-lg cursor-pointer"
                style={{
                  writingMode: 'vertical-lr',
                  direction: 'rtl',
                }}
              />
            </div>

            <span className="text-[10px] font-mono text-neutral-400 font-medium">
              {band.frequency >= 1000 ? `${band.frequency / 1000}kHz` : `${band.frequency}Hz`}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-center text-neutral-500 italic">
        Real-time Web Audio API frequency filter chain active.
      </p>
    </div>
  );
}
