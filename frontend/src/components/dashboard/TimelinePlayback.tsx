import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Clock,
  RotateCcw,
} from 'lucide-react';

interface TimelinePlaybackProps {
  onFrameChange?: (frameIndex: number) => void;
}

export const TimelinePlayback: React.FC<TimelinePlaybackProps> = ({ onFrameChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(12); // ~12:00
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [activeMode, setActiveMode] = useState<'Now' | 'Forecast' | 'History'>('Forecast');

  const totalFrames = 24; // 24 hours (00:00 to 23:00)

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = 1200 / playbackSpeed;
    const timer = setInterval(() => {
      setCurrentFrame((prev) => {
        const next = (prev + 1) % totalFrames;
        if (onFrameChange) onFrameChange(next);
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, onFrameChange]);

  const handlePrev = () => {
    setCurrentFrame((prev) => (prev > 0 ? prev - 1 : totalFrames - 1));
  };

  const handleNext = () => {
    setCurrentFrame((prev) => (prev + 1) % totalFrames);
  };

  const formatFrameTime = (frame: number) => {
    return `${frame.toString().padStart(2, '0')}:00`;
  };

  return (
    <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
      {/* Top Header: Time Control & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#18324B]/70">
        <div className="flex items-center space-x-3">
          <span className="text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider flex items-center gap-1.5">
            <Clock size={13} className="text-[#20D9E8]" />
            TIME CONTROL
          </span>

          {/* Transport Controls */}
          <div className="flex items-center space-x-1.5 bg-[#081426] p-1 rounded-lg border border-[#18324B]/80">
            <button
              onClick={handlePrev}
              className="p-1 text-[#91A5BB] hover:text-[#EDF5FF] hover:bg-[#12243C] rounded transition-colors"
              title="Previous Hour"
            >
              <SkipBack size={13} />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1 bg-[#20D9E8]/20 border border-[#20D9E8]/40 text-[#20D9E8] hover:bg-[#20D9E8]/30 rounded transition-colors"
              title={isPlaying ? 'Pause' : 'Play Timeline'}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              onClick={handleNext}
              className="p-1 text-[#91A5BB] hover:text-[#EDF5FF] hover:bg-[#12243C] rounded transition-colors"
              title="Next Hour"
            >
              <SkipForward size={13} />
            </button>
            <button
              onClick={() => setPlaybackSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1))}
              className="px-1.5 py-0.5 text-[10px] font-mono text-[#20D9E8] hover:bg-[#12243C] rounded transition-colors"
              title="Toggle Playback Speed"
            >
              {playbackSpeed}x
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center space-x-1 bg-[#081426] p-1 rounded-lg border border-[#18324B]/80 text-xs font-medium">
          {(['Now', 'Forecast', 'History'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setActiveMode(mode)}
              className={`px-3 py-1 rounded text-xs transition-all ${
                activeMode === mode
                  ? 'bg-[#20D9E8]/20 text-[#20D9E8] border border-[#20D9E8]/40 shadow-[0_0_8px_rgba(32,217,232,0.2)]'
                  : 'text-[#91A5BB] hover:text-[#EDF5FF]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Active Frame Timestamp Badge */}
        <div className="bg-[#20D9E8]/15 border border-[#20D9E8]/40 px-3 py-1 rounded-lg text-xs font-mono font-bold text-[#20D9E8] flex items-center space-x-1.5 shadow-[0_0_10px_rgba(32,217,232,0.2)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#20D9E8] animate-ping" />
          <span>{formatFrameTime(currentFrame)}</span>
        </div>
      </div>

      {/* Scrubber Timeline Bar */}
      <div className="my-4">
        <div className="flex justify-between text-[10px] font-mono text-[#57708C] mb-1.5">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>

        <input
          type="range"
          min={0}
          max={totalFrames - 1}
          value={currentFrame}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            setCurrentFrame(val);
            if (onFrameChange) onFrameChange(val);
          }}
          className="w-full h-1.5 bg-[#081426] rounded-lg appearance-none cursor-pointer accent-[#20D9E8]"
        />
      </div>

      {/* Atmospheric Legends Grid (Exact Match to Reference Bottom) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pt-3 border-t border-[#18324B]/70 text-[10px]">
        {/* Wind Legend */}
        <div>
          <div className="font-mono text-[#91A5BB] mb-1 flex justify-between">
            <span>Wind (km/h)</span>
            <span className="text-[#57708C]">0 — 100+</span>
          </div>
          <div className="h-1.5 rounded-full bg-gradient-to-r from-[#18324B] via-[#20D9E8] via-[#299CFF] to-[#F06565]" />
          <div className="flex justify-between font-mono text-[#57708C] text-[9px] mt-0.5">
            <span>0</span>
            <span>20</span>
            <span>55</span>
            <span>100</span>
          </div>
        </div>

        {/* Rain Legend */}
        <div>
          <div className="font-mono text-[#91A5BB] mb-1 flex justify-between">
            <span>Rain (mm/h)</span>
            <span className="text-[#57708C]">0 — 32+</span>
          </div>
          <div className="h-1.5 rounded-full bg-gradient-to-r from-[#003366] via-[#00ccff] via-[#f5b942] to-[#f06565]" />
          <div className="flex justify-between font-mono text-[#57708C] text-[9px] mt-0.5">
            <span>0</span>
            <span>4</span>
            <span>16</span>
            <span>32</span>
          </div>
        </div>

        {/* Temperature Legend */}
        <div>
          <div className="font-mono text-[#91A5BB] mb-1 flex justify-between">
            <span>Temperature (°C)</span>
            <span className="text-[#57708C]">-30° — 40°</span>
          </div>
          <div className="h-1.5 rounded-full bg-gradient-to-r from-[#6366f1] via-[#20D9E8] via-[#35D39A] via-[#F5B942] to-[#F06565]" />
          <div className="flex justify-between font-mono text-[#57708C] text-[9px] mt-0.5">
            <span>-30</span>
            <span>0</span>
            <span>21</span>
            <span>40</span>
          </div>
        </div>

        {/* Pressure Legend */}
        <div>
          <div className="font-mono text-[#91A5BB] mb-1 flex justify-between">
            <span>Pressure (hPa)</span>
            <span className="text-[#57708C]">970 — 1045</span>
          </div>
          <div className="h-1.5 rounded-full bg-gradient-to-r from-[#F06565] via-[#20D9E8] to-[#9A65F5]" />
          <div className="flex justify-between font-mono text-[#57708C] text-[9px] mt-0.5">
            <span>970</span>
            <span>1000</span>
            <span>1015</span>
            <span>1045</span>
          </div>
        </div>
      </div>
    </div>
  );
};
