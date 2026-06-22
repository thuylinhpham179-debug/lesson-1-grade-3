/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DIALOGUE, speakPhrases } from '../data';
import { sfx } from './SoundEffects';
import { Play, Pause, RotateCcw, Volume2, ArrowRight, Video, Languages, HelpCircle } from 'lucide-react';

interface DialogueTheaterProps {
  onComplete: () => void;
}

export default function DialogueTheater({ onComplete }: DialogueTheaterProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [visitedLines, setVisitedLines] = useState<Record<number, boolean>>({ 0: true });
  const playTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Stop auto-player when leaving or unmounting
  useEffect(() => {
    return () => {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    };
  }, []);

  // Sync pronunciation when current line changes in active Auto Play mode
  useEffect(() => {
    if (isPlaying) {
      const line = DIALOGUE[currentLineIndex];
      speakPhrases(line.text);
      setVisitedLines(prev => ({ ...prev, [currentLineIndex]: true }));

      // Plan next line trigger based on word lengths
      const wordCount = line.text.split(' ').length;
      const readDelay = Math.max(3000, wordCount * 550); // custom duration for children to listen

      playTimerRef.current = setTimeout(() => {
        if (currentLineIndex + 1 < DIALOGUE.length) {
          setCurrentLineIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
          sfx.playCheer();
        }
      }, readDelay);
    }

    return () => {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    };
  }, [currentLineIndex, isPlaying]);

  const handleTogglePlay = () => {
    sfx.playClick();
    if (!isPlaying) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    }
  };

  const handleSelectLine = (index: number) => {
    sfx.playClick();
    setIsPlaying(false);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);

    setCurrentLineIndex(index);
    const line = DIALOGUE[index];
    speakPhrases(line.text);
    setVisitedLines(prev => ({ ...prev, [index]: true }));
  };

  const handleNextLine = () => {
    sfx.playClick();
    setIsPlaying(false);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);

    if (currentLineIndex + 1 < DIALOGUE.length) {
      setCurrentLineIndex(prev => prev + 1);
      const line = DIALOGUE[currentLineIndex + 1];
      speakPhrases(line.text);
      setVisitedLines(prev => ({ ...prev, [currentLineIndex + 1]: true }));
    }
  };

  const handlePrevLine = () => {
    sfx.playClick();
    setIsPlaying(false);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);

    if (currentLineIndex > 0) {
      setCurrentLineIndex(prev => prev - 1);
      const line = DIALOGUE[currentLineIndex - 1];
      speakPhrases(line.text);
      setVisitedLines(prev => ({ ...prev, [currentLineIndex - 1]: true }));
    }
  };

  const handleReset = () => {
    sfx.playClick();
    setIsPlaying(false);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    setCurrentLineIndex(0);
    speakPhrases(DIALOGUE[0].text);
  };

  const allLinesHeard = Object.keys(visitedLines).length === DIALOGUE.length;

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl border-4 border-indigo-200 max-w-4xl mx-auto">
      {/* Title block */}
      <div className="text-center mb-6">
        <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
          <Video className="w-3.5 h-3.5" /> Xem Video & Thẩm Thấu Hội Thoại
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2 font-sans tracking-tight">
          Hội Thoại Vui Nhộn Gặp Gỡ! 🎭
        </h2>
        <p className="text-slate-500 text-sm md:text-base mt-1">
          Lắng nghe cuộc trò chuyện giữa hai bạn <b>Tom</b> và <b>Ben</b> về tên và số tuổi.
        </p>
      </div>

      {/* Main Theater / Storyboard layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6 items-stretch">
        
        {/* LEFT NAV: Sentences index list for children */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between max-h-[360px] overflow-y-auto">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase mb-2">Các Câu Hội Thoại</span>
            <div className="space-y-1.5">
              {DIALOGUE.map((line, idx) => {
                const isActive = idx === currentLineIndex;
                const isHeard = !!visitedLines[idx];
                return (
                  <button
                    key={line.id}
                    id={`dialogue-nav-item-${idx}`}
                    onClick={() => handleSelectLine(idx)}
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer select-none
                      ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md scale-[1.02]'
                          : 'bg-white text-slate-600 hover:bg-indigo-50 border border-slate-200'
                      }
                    `}
                  >
                    <span className="truncate pr-1">
                      {line.character}: "{line.text}"
                    </span>
                    {isHeard && !isActive && (
                      <span className="text-emerald-500 text-[10px] shrink-0">✔ Nghe</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 text-slate-400 text-[10px] italic flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> Nhấp câu bất kỳ để chọn nghe lại
          </div>
        </div>

        {/* CENTER & RIGHT: Dynamic storyboard player */}
        <div className="col-span-1 md:col-span-2 bg-gradient-to-b from-sky-450 to-indigo-900 bg-[#e2f1ff] rounded-2xl p-6 border-4 border-slate-700 shadow-inner flex flex-col justify-between items-center min-h-[350px] relative overflow-hidden">
          {/* Sky environment & animated clouds */}
          <div className="absolute top-4 left-4 text-xs font-mono font-bold text-indigo-750 bg-white/60 px-2 py-1 rounded-md shadow-xs flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" /> Đang Học: Câu {currentLineIndex + 1}/{DIALOGUE.length}
          </div>

          <div className="absolute top-4 right-4 z-10">
            <button
              id="dialogue-btn-lang-toggle"
              onClick={() => { sfx.playClick(); setShowTranslations(!showTranslations); }}
              className="px-2.5 py-1 text-xs font-bold rounded-lg border border-indigo-250 bg-white hover:bg-slate-50 text-indigo-600 shadow-sm cursor-pointer flex items-center gap-1"
            >
              <Languages className="w-3.5 h-3.5 text-indigo-500" />
              {showTranslations ? 'Ẩn nghĩa Việt' : 'Hiện nghĩa Việt'}
            </button>
          </div>

          {/* Active scene with characters talking */}
          <div className="w-full flex justify-between items-center mt-12 gap-2 flex-grow">
            {/* Character Tom (Left) */}
            <div className="flex flex-col items-center flex-1 transition-all">
              <motion.div
                animate={
                  DIALOGUE[currentLineIndex].character === 'Tom'
                    ? { scale: [1, 1.15, 1], y: [0, -10, 0] }
                    : { scale: 0.9, opacity: 0.7 }
                }
                transition={{ duration: 0.4 }}
                className="text-6xl md:text-7xl p-3 bg-white rounded-full border-4 border-indigo-400 shadow-lg relative"
              >
                {DIALOGUE[currentLineIndex].character === 'Tom' && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-indigo-500"></span>
                  </span>
                )}
                👦
              </motion.div>
              <span className={`text-sm md:text-base font-extrabold px-3 py-0.5 rounded-full mt-2 font-sans shadow-sm
                ${DIALOGUE[currentLineIndex].character === 'Tom' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}
              >
                Tom
              </span>
            </div>

            {/* Speaking Bubble connector */}
            <div className="flex-[2] flex flex-col justify-center items-center py-4 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLineIndex}
                  initial={{ opacity: 0, scale: 0.82, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-2xl p-4 shadow-xl border-4 border-indigo-500 relative max-w-sm"
                >
                  {/* Pin bubble direction style */}
                  <div className={`absolute bottom-full w-0 h-0 border-8 border-transparent border-b-white filter drop-shadow-[0_-3px_1px_rgba(0,0,0,0.1)]
                    ${DIALOGUE[currentLineIndex].character === 'Tom' ? 'left-1/4' : 'left-3/4'}`}
                  />
                  
                  {/* Sentence */}
                  <h3 className="text-base md:text-lg font-extrabold text-indigo-950 font-sans tracking-tight text-center flex items-center justify-center gap-1">
                    "{DIALOGUE[currentLineIndex].text}"
                    <button
                      id={`dialogue-speak-bubble-btn-${currentLineIndex}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        sfx.playClick();
                        speakPhrases(DIALOGUE[currentLineIndex].text);
                      }}
                      className="p-1 rounded-full text-indigo-500 hover:bg-indigo-50 transition-colors shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 fill-indigo-100" />
                    </button>
                  </h3>

                  {/* Translate if active */}
                  {showTranslations && (
                    <p className="text-xs text-slate-500 text-center font-sans tracking-tight leading-tight mt-1 pt-1.5 border-t border-slate-100 italic">
                      {DIALOGUE[currentLineIndex].translation}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Character Ben (Right) */}
            <div className="flex flex-col items-center flex-1 transition-all">
              <motion.div
                animate={
                  DIALOGUE[currentLineIndex].character === 'Ben'
                    ? { scale: [1, 1.15, 1], y: [0, -10, 0] }
                    : { scale: 0.9, opacity: 0.7 }
                }
                transition={{ duration: 0.4 }}
                className="text-6xl md:text-7xl p-3 bg-white rounded-full border-4 border-amber-400 shadow-lg relative"
              >
                {DIALOGUE[currentLineIndex].character === 'Ben' && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500"></span>
                  </span>
                )}
                🧒
              </motion.div>
              <span className={`text-sm md:text-base font-extrabold px-3 py-0.5 rounded-full mt-2 font-sans shadow-sm
                ${DIALOGUE[currentLineIndex].character === 'Ben' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500'}`}
              >
                Ben
              </span>
            </div>
          </div>

          {/* Player controls */}
          <div className="w-full mt-6 bg-white/70 p-3 rounded-xl border border-white/60 flex items-center justify-between gap-2 z-10">
            <button
              id="dialogue-btn-reset"
              onClick={handleReset}
              title="Phát lại từ câu lẻ 1"
              className="p-2 border border-slate-300 hover:bg-white text-slate-600 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                id="dialogue-btn-prev"
                onClick={handlePrevLine}
                disabled={currentLineIndex === 0}
                className="px-3 py-2 border border-slate-300 hover:bg-white text-slate-600 rounded-lg text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Trước
              </button>
              
              <button
                id="dialogue-btn-play-pause"
                onClick={handleTogglePlay}
                className={`px-5 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer
                  ${isPlaying ? 'bg-rose-500 hover:brightness-110' : 'bg-indigo-600 hover:brightness-110'}`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-white" /> Dừng tự phát
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" /> Tự động chạy mẫu
                  </>
                )}
              </button>

              <button
                id="dialogue-btn-next"
                onClick={handleNextLine}
                disabled={currentLineIndex === DIALOGUE.length - 1}
                className="px-3 py-2 border border-slate-300 hover:bg-white text-slate-600 rounded-lg text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Tiếp
              </button>
            </div>

            <span className="text-xs text-slate-500 font-bold px-2">
              {currentLineIndex + 1} / {DIALOGUE.length}
            </span>
          </div>

        </div>
      </div>

      {/* Progress metrics & transition next stage button */}
      <div className="mt-8 bg-slate-50 border-2 border-slate-100 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 text-white p-3 rounded-xl shadow-md">
            <Volume2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="font-bold text-slate-700 text-sm md:text-base">
              Hội thoại hấp thụ: {Object.keys(visitedLines).length} / {DIALOGUE.length} câu mẫu
            </h4>
            <p className="text-xs text-slate-400">
              {allLinesHeard
                ? 'Xuất sắc! Bé đã luyện nghe tất cả các câu tiếng Anh. Bây giờ hãy thử đóng vai nhé!'
                : 'Hãy nhấp nghe đầy đủ cả 9 câu nói của Tom & Ben để mở khóa phần Đóng Vai vui nhộn!'}
            </p>
          </div>
        </div>

        <button
          id="dialogue-stage-next-btn"
          onClick={() => {
            sfx.playClick();
            onComplete();
          }}
          disabled={!allLinesHeard}
          className={`flex items-center justify-center gap-2 px-8 py-3 rounded-full font-bold shadow-lg transition-all text-base w-full sm:w-auto relative group overflow-hidden cursor-pointer
            ${
              allLinesHeard
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:brightness-110 active:scale-95'
                : 'bg-slate-200 text-slate-400 shadow-none border-2 border-slate-300 cursor-not-allowed'
            }
          `}
        >
          {allLinesHeard ? <ArrowRight className="w-5 h-5" /> : null}
          Bắt Đầu Đóng Vai Nói!
        </button>
      </div>
    </div>
  );
}
