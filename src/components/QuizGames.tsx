/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sfx } from './SoundEffects';
import { speakPhrases } from '../data';
import { Star, Trophy, ArrowRight, AlertCircle, Smile, Sparkles, User, Award, CheckCircle2 } from 'lucide-react';

interface QuizQuestion {
  id: number;
  type: 'word' | 'conv';
  title: string;
  targetTerm?: string;
  questionText?: string;
  subText?: string;
  options: {
    id: string;
    text?: string;
    image?: string;
    isCorrect: boolean;
  }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  // 1. Word Quizzes (Matching target word to correct illustration card)
  {
    id: 1,
    type: 'word',
    title: 'Word Quiz: Bé hãy chọn hình ứng với từ dưới đây!',
    targetTerm: 'meet',
    options: [
      { id: '1a', image: '/src/assets/images/meet_friends_1782097506594.jpg', isCorrect: true },
      { id: '1b', image: '/src/assets/images/friendly_smile_1782097489788.jpg', isCorrect: false }
    ]
  },
  {
    id: 2,
    type: 'word',
    title: 'Word Quiz: Bé hãy chọn hình ứng với từ dưới đây!',
    targetTerm: 'old',
    options: [
      { id: '2a', image: '/src/assets/images/nametag_tom_1782097476788.jpg', isCorrect: false },
      { id: '2b', image: '/src/assets/images/birthday_six_1782097520420.jpg', isCorrect: true }
    ]
  },
  {
    id: 3,
    type: 'word',
    title: 'Word Quiz: Bé hãy chọn hình ứng với từ dưới đây!',
    targetTerm: 'nice',
    options: [
      { id: '3a', image: '/src/assets/images/friendly_smile_1782097489788.jpg', isCorrect: true },
      { id: '3b', image: '/src/assets/images/nametag_tom_1782097476788.jpg', isCorrect: false }
    ]
  },
  {
    id: 4,
    type: 'word',
    title: 'Word Quiz: Bé hãy chọn hình ứng với từ dưới đây!',
    targetTerm: 'name',
    options: [
      { id: '4a', image: '/src/assets/images/nametag_tom_1782097476788.jpg', isCorrect: true },
      { id: '4b', image: '/src/assets/images/birthday_six_1782097520420.jpg', isCorrect: false }
    ]
  },
  // 2. Conversation Quizzes (Fill the missing replies)
  {
    id: 5,
    type: 'conv',
    title: 'Conversation Quiz: Hãy chọn câu nói đúng của Tom!',
    questionText: 'Tom: "________________?"\nBen: "My name is Ben."',
    subText: 'Ben trả lời "Tên tớ là Ben". Tom hỏi gì đây?',
    options: [
      { id: '5a', text: 'What is your name?', isCorrect: true },
      { id: '5b', text: 'How old are you?', isCorrect: false }
    ]
  },
  {
    id: 6,
    type: 'conv',
    title: 'Conversation Quiz: Hãy chọn câu nói đúng của Ben!',
    questionText: 'Tom: "Nice to meet you, Ben."\nBen: "________________."',
    subText: 'Tom nói "Rất vui được gặp cậu, Ben". Ben đáp lại như thế nào?',
    options: [
      { id: '6a', text: 'What is your name?', isCorrect: false },
      { id: '6b', text: 'Nice to meet you, too.', isCorrect: true }
    ]
  },
  {
    id: 7,
    type: 'conv',
    title: 'Conversation Quiz: Hãy chọn câu nói đúng của Tom!',
    questionText: 'Tom: "________________?"\nBen: "I am six years old."',
    subText: 'Ben tự nói "Tớ sáu tuổi". Tom đã hỏi thế nào?',
    options: [
      { id: '7a', text: 'How old are you?', isCorrect: true },
      { id: '7b', text: 'How are you?', isCorrect: false }
    ]
  }
];

interface QuizGamesProps {
  studentName: string;
  setStudentName: (name: string) => void;
  roleplayScore: number;
  onComplete: (correctAnswersCount: number) => void;
}

export default function QuizGames({ studentName, setStudentName, roleplayScore, onComplete }: QuizGamesProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  
  // Trạng thái nhập tên bé trước khi làm bài trắc nghiệm
  const [isStarted, setIsStarted] = useState(studentName ? true : false);
  const [enteredName, setEnteredName] = useState(studentName || '');
  const [isDoneQuiz, setIsDoneQuiz] = useState(false);

  const activeQuestion = QUIZ_QUESTIONS[currentIdx];

  const handleStartQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enteredName.trim()) {
      sfx.playIncorrect();
      return;
    }
    sfx.playCorrect();
    setStudentName(enteredName.trim());
    setIsStarted(true);
  };

  const handleOptionClick = (optionId: string, isCorrect: boolean) => {
    if (isAnswered) return;
    setSelectedOptionId(optionId);
    setIsAnswered(true);

    if (isCorrect) {
      sfx.playCorrect();
      setCorrectAnswersCount(prev => prev + 1);
      if (activeQuestion.targetTerm) {
        speakPhrases(activeQuestion.targetTerm);
      } else {
        const correctText = activeQuestion.options.find(o => o.isCorrect)?.text || '';
        speakPhrases(correctText);
      }
    } else {
      sfx.playIncorrect();
      setWrongOptionId(optionId);
    }
  };

  const handleNext = () => {
    sfx.playClick();
    setSelectedOptionId(null);
    setIsAnswered(false);
    setWrongOptionId(null);

    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx(prev => prev + 1);
    } else {
      sfx.playCheer();
      setIsDoneQuiz(true);
    }
  };

  const handleRestart = () => {
    sfx.playClick();
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setIsAnswered(false);
    setWrongOptionId(null);
    setCorrectAnswersCount(0);
    setIsDoneQuiz(false);
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl border-4 border-amber-200 max-w-4xl mx-auto">
      
      {/* Quiz Dashboard Title */}
      <div className="text-center mb-6">
        <span className="bg-amber-100 text-amber-805 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1 animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Trò Chơi Trắc Nghiệm Tương Tác
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2 font-sans tracking-tight">
          Thử Tài Trí Nhớ Siêu Phàm! 🧸💡
        </h2>
        <p className="text-slate-500 text-sm md:text-base mt-1">
          Bé hãy vượt qua các câu hỏi trắc nghiệm ôn tập để lưu lại thành tích học tập vẻ vang nhé!
        </p>
      </div>

      {/* STAGE A: NHẬP TÊN BÉ TRƯỚC KHI LÀM TRẦM NGHIỆM */}
      {!isStarted ? (
        <div className="max-w-md mx-auto my-8 bg-amber-50/50 border-4 border-dashed border-amber-250 p-6 rounded-2xl shadow-sm text-center animate-fadeIn">
          <span className="text-5xl block mb-3">👶📝</span>
          <h3 className="text-lg font-extrabold text-amber-950 font-sans">Nhập tên của bé để bắt đầu trắc nghiệm</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Bảng vàng Quizizz và chứng nhận học sinh xuất sắc sẽ sử dụng tên này của bé!
          </p>

          <form onSubmit={handleStartQuiz} className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-3.5 w-4 font-bold text-amber-500/80" />
              <input
                type="text"
                placeholder="Nhập tên bé (Ví dụ: Thùy Linh)"
                value={enteredName}
                onChange={(e) => setEnteredName(e.target.value)}
                className="w-full bg-white border-2 border-amber-200 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 rounded-xl pl-11 pr-4 py-3.5 font-bold outline-none text-sm font-sans text-slate-755 placeholder-slate-350"
              />
            </div>

            <button
              id="quiz-btn-join"
              type="submit"
              disabled={!enteredName.trim()}
              className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 active:scale-95 disabled:opacity-40 text-white font-black py-3 px-6 rounded-xl text-sm transition-all shadow-md cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Vào Thử Thách Trắc Nghiệm! 🚀</span>
            </button>
          </form>
        </div>
      ) : !isDoneQuiz ? (
        
        /* QUIZ ACTIVE SCREEN */
        <div className="max-w-xl mx-auto my-6 animate-fadeIn">
          
          {/* Progress gauge */}
          <div className="flex justify-between items-center text-xs font-bold text-slate-450 mb-3 px-2">
            <span className="font-sans">HỌC SINH: <b className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md">{studentName}</b></span>
            <span>CÂU HỎI {currentIdx + 1} / {QUIZ_QUESTIONS.length}</span>
            <span className="text-amber-600">🏆 Đúng: {correctAnswersCount}</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-3 mb-6 overflow-hidden border">
            <div
              className="bg-amber-400 h-full transition-all duration-300"
              style={{ width: `${((currentIdx) / QUIZ_QUESTIONS.length) * 105}%` }}
            />
          </div>

          <div className="bg-gradient-to-br from-amber-50/40 to-yellow-50/20 p-5 rounded-2xl border-2 border-amber-100 mb-6 relative">
            <h3 className="font-extrabold text-slate-800 text-base md:text-lg mb-3 tracking-tight flex items-start gap-1.5 leading-snug">
              <span className="bg-amber-400 text-white rounded-full p-0.5 mt-0.5 flex items-center justify-center shrink-0 w-5 h-5 text-xs">?</span>
              {activeQuestion.title}
            </h3>

            {/* CASE 1: Word questions -> show english word term center banner */}
            {activeQuestion.type === 'word' && (
              <div className="text-center my-5 bg-white p-4 rounded-xl border-2 border-amber-300 shadow-sm max-w-xs mx-auto">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">Từ tiếng anh</span>
                <h4 className="text-3xl font-black text-amber-600 font-sans tracking-wide capitalize mt-1">
                  {activeQuestion.targetTerm}
                </h4>
                <button
                  id={`quiz-speak-btn-${currentIdx}`}
                  onClick={() => speakPhrases(activeQuestion.targetTerm || '')}
                  className="mt-1.5 text-xs text-indigo-500 font-extrabold flex items-center justify-center gap-1 mx-auto"
                >
                  <Smile className="w-3.5 h-3.5" /> Bấm nghe phát âm 🔊
                </button>
              </div>
            )}

            {/* CASE 2: Conversation questions -> show comic dialog context */}
            {activeQuestion.type === 'conv' && (
              <div className="my-4 bg-slate-800 text-slate-100 font-mono p-4 rounded-xl border-4 border-slate-700 shadow-inner relative text-left">
                <pre className="text-sm md:text-base font-sans whitespace-pre-line leading-relaxed font-bold">
                  {activeQuestion.questionText}
                </pre>
                
                {activeQuestion.subText && (
                  <p className="text-[11px] text-amber-300 font-sans border-t border-slate-700 pt-1.5 mt-2.5">
                    💡 Gợi ý của thầy: {activeQuestion.subText}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* OPTIONS CONTAINER */}
          <div className="grid grid-cols-2 gap-4">
            {activeQuestion.options.map((option) => {
              const isSelected = selectedOptionId === option.id;
              const isWrong = wrongOptionId === option.id;
              const isCorrectOpt = option.isCorrect;

              return (
                <button
                  key={option.id}
                  id={`quiz-option-${option.id}`}
                  onClick={() => handleOptionClick(option.id, option.isCorrect)}
                  disabled={isAnswered}
                  className={`relative p-3 rounded-2xl border-4 transition-all duration-250 flex flex-col justify-center items-center shadow-md select-none outline-none cursor-pointer
                    ${
                      isAnswered
                        ? isCorrectOpt
                          ? 'bg-emerald-55 border-emerald-400 text-emerald-800 shadow-lg scale-105'
                          : isWrong
                          ? 'bg-rose-55 border-rose-400 text-rose-800 opacity-60 animate-shake'
                          : 'bg-white border-slate-100 text-slate-400 opacity-40'
                        : 'bg-white border-slate-200 hover:border-amber-400 hover:shadow-lg hover:scale-[1.02]'
                    }
                  `}
                >
                  {/* Option Image render if Word matching quiz */}
                  {option.image ? (
                    <div className="w-full h-36 md:h-40 rounded-xl overflow-hidden relative border border-slate-100 bg-white">
                      <img
                        src={option.image}
                        alt="option content"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    /* Text option render if Conversation fill quiz */
                    <span className="text-base md:text-lg font-extrabold font-sans text-center px-4 py-8 break-words leading-snug">
                      {option.text}
                    </span>
                  )}

                  {/* Feedback icon overlays */}
                  {isAnswered && isCorrectOpt && (
                    <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-1 shadow-md border-2 border-white flex items-center justify-center animate-bounce">
                      <Star className="w-4 h-4 fill-white" />
                    </div>
                  )}

                  {isAnswered && isWrong && (
                    <div className="absolute top-2 right-2 bg-rose-500 text-white rounded-full p-1 shadow-md border-2 border-white flex items-center justify-center">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* NEXT ANSWER ACTION CONTAINER */}
          <div className="mt-6 flex justify-end">
            <button
              id="quiz-btn-next-action"
              onClick={handleNext}
              disabled={!isAnswered}
              className={`flex items-center gap-1.5 px-6 py-2.5 rounded-full font-bold shadow-md transition-all text-sm cursor-pointer
                ${
                  isAnswered
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white hover:brightness-110 active:scale-95'
                    : 'bg-slate-200 text-slate-400 shadow-none border-2 border-slate-300 cursor-not-allowed'
                }
              `}
            >
              Tiếp Theo
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        /* QUIZ DONE COMPLETION OVERLAY SCREEN WITH DETAILED METRICS FOR TEACHER RECORDING */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl border-4 border-dashed border-amber-400 max-w-xl mx-auto animate-fadeIn"
        >
          <div className="flex justify-center mb-4">
            <div className="bg-amber-400 text-white p-5 rounded-full border-4 border-white shadow-xl relative animate-pulse">
              <Trophy className="w-14 h-14" />
            </div>
          </div>

          <span className="text-[10px] text-amber-80 *uppercase tracking-widest font-black bg-amber-100/80 px-2.5 py-1 rounded-full">BÁO CÁO THÀNH TÍCH</span>
          <h3 className="text-2xl md:text-3xl font-extrabold text-amber-900 font-sans mt-2">
            Kết Quả Của Bé {studentName}! 🏆
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6 px-6 max-w-md mx-auto">
            {/* Quiz score metrics */}
            <div className="bg-white border-2 border-amber-200 p-4 rounded-xl text-center shadow-sm">
              <span className="text-slate-450 text-[10px] font-bold uppercase tracking-wider block">Trắc nghiệm Quiz</span>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <span className="text-3.5xl font-black text-amber-600 font-sans">
                  {correctAnswersCount}
                </span>
                <span className="text-slate-400 text-xl font-bold">/</span>
                <span className="text-xl font-bold text-slate-600">
                  {QUIZ_QUESTIONS.length}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Câu trả lời đúng</span>
            </div>

            {/* Inherited Roleplay pronounce score metrics */}
            <div className="bg-white border-2 border-purple-200 p-4 rounded-xl text-center shadow-sm">
              <span className="text-slate-455 text-[10px] font-bold uppercase tracking-wider block">Phát âm Đóng vai</span>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <Award className="w-5 h-5 text-purple-600 shrink-0" />
                <span className="text-3.5xl font-black text-purple-800 font-sans">
                  {roleplayScore}%
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Mức độ phát âm chuẩn</span>
            </div>
          </div>

          <div className="bg-white/80 border border-amber-100 rounded-xl p-4.5 mx-6 my-4 text-xs max-w-sm mx-auto text-left flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-550 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-700">Cập nhật kết quả vào Quizziz lớp học!</p>
              <p className="text-slate-500 mt-0.5 font-medium">Bấm hoàn thành bài học bên dưới để lưu trữ và hiển thị kết quả của bé vào bảng xếp hạng lớp cho giáo viên lưu trữ.</p>
            </div>
          </div>

          <p className="text-slate-700 px-8 text-sm md:text-base leading-snug">
            {correctAnswersCount === QUIZ_QUESTIONS.length
              ? 'Thật kinh ngạc! Bé đạt điểm 10 tuyệt đối và một trí nhớ vượt trội! 😍✨'
              : 'Tuyệt diệu! Bé rất thông minh và tài năng. Hãy ôn bài lại để đạt điểm chuẩn 100% nhé! 🧚‍♀️'}
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-6 px-6">
            <button
              id="quiz-btn-restart"
              onClick={handleRestart}
              className="px-6 py-2.5 rounded-full border-2 border-slate-350 hover:bg-slate-100 text-slate-600 font-bold text-sm transition-all shadow-sm w-full sm:w-auto text-center cursor-pointer"
            >
              Chơi lại Quiz
            </button>
            <button
              id="quiz-btn-complete-lesson"
              onClick={() => onComplete(correctAnswersCount)}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all text-base w-full sm:w-auto cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-yellow-200 fill-yellow-250 animate-pulse" />
              Lưu Thành Tích Lớp Học! 🏁
            </button>
          </div>
        </motion.div>
      )}

      {/* Styled custom shaking animation keyframe */}
      <style>{`
        @keyframes shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          50% { transform: translateX(8px); }
          75% { transform: translateX(-8px); }
          100% { transform: translateX(0); }
        }
        .animate-shake {
          animation: shake 0.35s ease-in-out;
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
