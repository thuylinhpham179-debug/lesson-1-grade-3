/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VOCABULARY, speakPhrases } from '../data';
import { sfx } from './SoundEffects';
import { Volume2, RefreshCw, Star, CheckCircle, ArrowRight, BookOpen } from 'lucide-react';

interface VocabularyProps {
  onComplete: () => void;
}

export default function Vocabulary({ onComplete }: VocabularyProps) {
  // Store status of which cards have been fully rotated (flipped) and listened to
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [listenedCards, setListenedCards] = useState<Record<number, boolean>>({});
  const [successAnimationIdx, setSuccessAnimationIdx] = useState<number | null>(null);

  const handleCardClick = (idx: number) => {
    sfx.playClick();
    setFlippedCards((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleSpeak = (idx: number, text: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card flip
    sfx.playClick();
    speakPhrases(text);

    setListenedCards((prev) => {
      const updated = { ...prev, [idx]: true };
      // Check if this was the last word listened to
      if (Object.keys(updated).length === VOCABULARY.length && Object.keys(prev).length < VOCABULARY.length) {
        sfx.playStar();
      }
      return updated;
    });

    setSuccessAnimationIdx(idx);
    setTimeout(() => {
      setSuccessAnimationIdx(null);
    }, 800);
  };

  const isAllLearned = Object.keys(listenedCards).length === VOCABULARY.length;
  const cardThemes = [
    { bg: 'bg-sky-50 border-sky-300 text-sky-800', accent: 'bg-sky-500', button: 'hover:bg-sky-100 text-sky-600' },
    { bg: 'bg-amber-50 border-amber-300 text-amber-800', accent: 'bg-amber-500', button: 'hover:bg-amber-100 text-amber-600' },
    { bg: 'bg-emerald-50 border-emerald-300 text-emerald-800', accent: 'bg-emerald-500', button: 'hover:bg-emerald-100 text-emerald-600' },
    { bg: 'bg-rose-50 border-rose-300 text-rose-800', accent: 'bg-rose-500', button: 'hover:bg-rose-100 text-rose-600' },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl border-4 border-sky-200 max-w-4xl mx-auto">
      {/* Intro info */}
      <div className="text-center mb-8">
        <span className="bg-sky-100 text-sky-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5" /> Từ Vựng Thú Vị Tiếng Anh Lớp 3
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2 font-sans tracking-tight">
          Học Từ Mới Với Thẻ Flashcard! 🃏
        </h2>
        <p className="text-slate-500 text-sm md:text-base mt-1">
          Hãy nhấp vào loa để <b>Lắng Nghe phát âm</b>, nhấp vào thẻ bài để <b>Lật và xem nghĩa</b> nhé!
        </p>
      </div>

      {/* Cards list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
        {VOCABULARY.map((word, idx) => {
          const isFlipped = !!flippedCards[idx];
          const isListened = !!listenedCards[idx];
          const isSuccessAnim = successAnimationIdx === idx;
          const theme = cardThemes[idx % cardThemes.length];

          return (
            <div
              key={word.term}
              className="relative h-80 w-full cursor-pointer perspective"
              onClick={() => handleCardClick(idx)}
            >
              <motion.div
                id={`vocab-card-${idx}`}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="w-full h-full preserve-3d relative"
              >
                {/* FRONT SIDE */}
                <div
                  className={`absolute inset-0 w-full h-full backface-hidden rounded-2xl border-4 p-4 flex flex-col items-center justify-between shadow-md transition-shadow hover:shadow-lg ${theme.bg}`}
                >
                  {/* Badge header */}
                  <div className="w-full flex justify-between items-center text-xs">
                    <span className="font-bold tracking-wider text-slate-400">WORD {idx + 1}</span>
                    {isListened && (
                      <span className="text-emerald-500 font-bold flex items-center gap-0.5">
                        <CheckCircle className="w-4.5 h-4.5 fill-emerald-100" /> Đã Nghe
                      </span>
                    )}
                  </div>

                  {/* Word Image */}
                  <div className="w-28 h-28 my-2 rounded-xl overflow-hidden border-2 border-slate-100 relative bg-white">
                    <img
                      src={word.image}
                      alt={word.term}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Term word */}
                  <div className="text-center">
                    <h3 className="text-2xl font-extrabold tracking-tight font-sans text-slate-800 capitalize">
                      {word.term}
                    </h3>
                    <p className="text-sm text-slate-400 font-mono italic mt-0.5">{word.phonetic}</p>
                  </div>

                  {/* Speaker action */}
                  <div className="flex gap-2 w-full mt-2">
                    <motion.button
                      id={`vocab-speaker-btn-${idx}`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      animate={isSuccessAnim ? { scale: [1, 1.2, 1] } : {}}
                      onClick={(e) => handleSpeak(idx, word.term, e)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${theme.accent} text-white hover:brightness-110`}
                    >
                      <Volume2 className="w-4 h-4 fill-white/20" /> Nghe Từ
                    </motion.button>
                  </div>

                  <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 hover:text-slate-500">
                    <RefreshCw className="w-3 h-3" /> Xem dịch nghĩa
                  </div>
                </div>

                {/* BACK SIDE */}
                <div
                  className={`absolute inset-0 w-full h-full backface-hidden rounded-2xl border-4 p-4 flex flex-col items-center justify-between shadow-lg text-slate-800 rotate-y-180 bg-slate-50 border-slate-300`}
                >
                  <div className="w-full flex justify-between items-center text-xs">
                    <span className="font-extrabold text-slate-400 uppercase">Ý nghĩa & Ví dụ</span>
                    <span className="text-indigo-600 font-bold">Lật mặt 🔄</span>
                  </div>

                  {/* Definition box */}
                  <div className="text-center my-3 bg-white w-full rounded-xl p-3 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Nghĩa là</span>
                    <p className="text-lg font-bold text-slate-800 font-sans">{word.meaning}</p>
                  </div>

                  {/* Example sentence box */}
                  <div className="w-full bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-xl p-3.5 relative flex flex-col justify-center">
                    <button
                      id={`vocab-example-speaker-${idx}`}
                      onClick={(e) => handleSpeak(idx, word.example, e)}
                      title="Phát âm câu mẫu"
                      className="absolute top-1 right-1 bg-white hover:bg-slate-50 p-1 rounded-full text-indigo-500 border border-indigo-200 hover:scale-105 transition-all shadow-xs cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[9px] font-bold tracking-wider text-indigo-400 uppercase block mb-1">Câu ví dụ</span>
                    <p className="text-sm font-extrabold text-indigo-950 font-sans leading-tight">
                      "{word.example}"
                    </p>
                    <p className="text-xs text-slate-600 font-sans leading-tight mt-1 italic">
                      ({word.exampleMeaning})
                    </p>
                  </div>

                  <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Nhấp để quay lại
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Progress & Transition dashboard */}
      <div className="mt-8 bg-slate-50 border-2 border-slate-100 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-sky-500 text-white p-3 rounded-xl shadow-md">
            <Star className="w-6 h-6 fill-yellow-200 animate-pulse text-yellow-200" />
          </div>
          <div>
            <h4 className="font-bold text-slate-700 text-sm md:text-base">
              Tiến Trình Học Từ Mới: {Object.keys(listenedCards).length} / {VOCABULARY.length} Từ Đã Học
            </h4>
            <p className="text-xs text-slate-400">
              {isAllLearned
                ? 'Tuyệt vời! Bé đã nắm vững các từ mới và mở khóa thành công hội thoại!'
                : 'Nghe phát âm của tất cả 4 từ để kiếm thêm 4 ngôi sao vàng nhé!'}
            </p>
          </div>
        </div>

        <button
          id="vocab-next-btn"
          onClick={() => {
            sfx.playClick();
            onComplete();
          }}
          disabled={!isAllLearned}
          className={`flex items-center justify-center gap-2 px-8 py-3 rounded-full font-bold shadow-lg transition-all text-base w-full sm:w-auto relative group overflow-hidden cursor-pointer
            ${
              isAllLearned
                ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white hover:brightness-110 active:scale-95 cursor-pointer'
                : 'bg-slate-200 text-slate-400 shadow-none border-2 border-slate-300 cursor-not-allowed'
            }
          `}
        >
          {isAllLearned ? <ArrowRight className="w-5 h-5 animate-bounce-horizontal" /> : null}
          Xem Video Hội Thoại!
        </button>
      </div>

      {/* CSS details for 3D flip card effect */}
      <style>{`
        .perspective {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}
