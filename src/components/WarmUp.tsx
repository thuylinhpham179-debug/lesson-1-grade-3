/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sfx } from './SoundEffects';
import { speakPhrases } from '../data';
import { Sparkles, Trophy, Star, Smile, RefreshCcw } from 'lucide-react';

interface CardItem {
  id: string;
  text: string;
  lang: 'en' | 'vi';
  pairId: string;
}

const INITIAL_PAIRS = [
  { id: '1', en: 'Hello!', vi: 'Xin chào!' },
  { id: '2', en: 'Goodbye!', vi: 'Tạm biệt!' },
  { id: '3', en: 'How are you?', vi: 'Bạn khỏe không?' },
  { id: '4', en: 'Thank you!', vi: 'Cảm ơn bạn!' },
];

interface WarmUpProps {
  onComplete: () => void;
}

export default function WarmUp({ onComplete }: WarmUpProps) {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selected, setSelected] = useState<CardItem | null>(null);
  const [matched, setMatched] = useState<string[]>([]); // stores pairIds
  const [wrongAnimationId, setWrongAnimationId] = useState<string | null>(null);
  const [showWinMessage, setShowWinMessage] = useState(false);

  // Initialize and shuffle cards
  const initializeGame = () => {
    sfx.playClick();
    const gameCards: CardItem[] = [];
    INITIAL_PAIRS.forEach((item) => {
      gameCards.push({ id: `en-${item.id}`, text: item.en, lang: 'en', pairId: item.id });
      gameCards.push({ id: `vi-${item.id}`, text: item.vi, lang: 'vi', pairId: item.id });
    });
    // Shuffle
    setCards(gameCards.sort(() => Math.random() - 0.5));
    setMatched([]);
    setSelected(null);
    setShowWinMessage(false);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  const handleCardClick = (card: CardItem) => {
    if (matched.includes(card.pairId)) return; // already matched
    sfx.playClick();

    if (card.lang === 'en') {
      speakPhrases(card.text);
    }

    if (!selected) {
      setSelected(card);
      return;
    }

    // click on the same card -> unselect
    if (selected.id === card.id) {
      setSelected(null);
      return;
    }

    // Check if it's the partner card (different language, same pairId)
    if (selected.pairId === card.pairId && selected.lang !== card.lang) {
      // Correct Match!
      setMatched((prev) => [...prev, card.pairId]);
      setSelected(null);
      sfx.playCorrect();

      // Check if all matched
      if (matched.length + 1 === INITIAL_PAIRS.length) {
        setTimeout(() => {
          sfx.playCheer();
          setShowWinMessage(true);
        }, 500);
      }
    } else {
      // Incorrect Match!
      setWrongAnimationId(card.id);
      sfx.playIncorrect();
      setTimeout(() => {
        setWrongAnimationId(null);
        setSelected(null);
      }, 600);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-2xl border-4 border-yellow-200 max-w-4xl mx-auto">
      {/* Intro section */}
      <div className="text-center mb-6">
        <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
          <Smile className="w-3.5 h-3.5" /> Khởi Động & Kiểm Tra Bài Cũ
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mt-2 font-sans tracking-tight">
          Nối Cặp Lời Chào Thú Vị! 🌸
        </h2>
        <p className="text-slate-500 mt-1 text-sm md:text-base">
          Hãy giúp các bạn gấu ghép các cụm từ Chào hỏi tiếng Anh với nghĩa tiếng Việt tương ứng nhé!
        </p>
      </div>

      {/* Main card stage */}
      {!showWinMessage ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
          <AnimatePresence>
            {cards.map((card) => {
              const isSelected = selected?.id === card.id;
              const isMatched = matched.includes(card.pairId);
              const isWrong = wrongAnimationId === card.id;

              return (
                <motion.button
                  key={card.id}
                  id={`warmup-card-${card.id}`}
                  onClick={() => handleCardClick(card)}
                  disabled={isMatched}
                  layout
                  whileHover={{ scale: isMatched ? 1 : 1.05 }}
                  whileTap={{ scale: isMatched ? 1 : 0.95 }}
                  animate={
                    isWrong
                      ? { x: [-10, 10, -10, 10, 0] }
                      : isMatched
                      ? { scale: [1, 1.05, 1], opacity: 0.6 }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.3 }}
                  className={`relative h-28 md:h-32 flex flex-col justify-center items-center text-center p-4 rounded-2xl border-4 font-bold transition-shadow duration-300 shadow-md outline-none cursor-pointer
                    ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-800 shadow-none'
                        : isSelected
                        ? 'bg-amber-100 border-amber-500 text-amber-800 ring-4 ring-amber-200 shadow-lg'
                        : 'bg-white border-sky-200 hover:border-sky-400 hover:shadow-lg text-slate-700'
                    }
                  `}
                >
                  {/* Lang indicator */}
                  <span className="absolute top-1 right-2 text-[10px] uppercase font-bold text-slate-400">
                    {card.lang === 'en' ? '🇬🇧 Tiếng Anh' : '🇻🇳 Tiếng Việt'}
                  </span>

                  <span className="text-base md:text-lg tracking-tight leading-snug break-words px-2 font-sans text-center">
                    {card.text}
                  </span>

                  {/* Icon overlays */}
                  {isMatched && (
                    <div className="absolute -bottom-2 bg-emerald-500 text-white rounded-full p-1 border-2 border-white shadow-md">
                      <Star className="w-3 h-3 fill-white" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-10 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl border-4 border-dashed border-yellow-400 max-w-lg mx-auto"
        >
          <div className="flex justify-center mb-4">
            <div className="relative">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
                className="absolute inset-0 bg-yellow-300 opacity-20 blur-xl rounded-full scale-110"
              />
              <div className="bg-yellow-400 text-white p-5 rounded-full border-4 border-white shadow-xl relative z-10">
                <Trophy className="w-12 h-12 fill-yellow-200" />
              </div>
            </div>
          </div>

          <h3 className="text-2xl md:text-3xl font-extrabold text-amber-900 font-sans">
            Tuyệt Vời! Đã Hoàn Thành! 🎉
          </h3>
          <p className="text-slate-600 mt-2 px-6 text-sm md:text-base">
            Bé đã hoàn thành phần ôn tập bài cũ xuất sắc và nhận được <b>4 ngôi sao</b> lấp lánh! ✨
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-6 px-6">
            <button
              id="warmup-btn-replay"
              onClick={initializeGame}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-slate-300 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-all shadow-sm w-full sm:w-auto justify-center cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" /> Chơi Lại
            </button>
            <button
              id="warmup-btn-vocab-transition"
              onClick={onComplete}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all text-base w-full sm:w-auto relative group overflow-hidden cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-yellow-200" />
              Học Từ Mới Ngay!
            </button>
          </div>
        </motion.div>
      )}

      {/* Footer statistics */}
      {!showWinMessage && (
        <div className="flex justify-between items-center bg-slate-50 rounded-2xl p-4 mt-6 border-2 border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-sm font-semibold">Đã nối:</span>
            <span className="text-base font-bold text-slate-800">
              {matched.length} / {INITIAL_PAIRS.length} câu
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[...Array(INITIAL_PAIRS.length)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < matched.length ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
