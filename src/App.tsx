/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Stage, LessonProgress, StudentRecord } from './types';
import { sfx } from './components/SoundEffects';
import { speakPhrases, COVER_IMAGE } from './data';
import WarmUp from './components/WarmUp';
import Vocabulary from './components/Vocabulary';
import DialogueTheater from './components/DialogueTheater';
import RolePlay from './components/RolePlay';
import QuizGames from './components/QuizGames';
import { Star, Award, Shield, User, Trophy, RotateCcw, Lightbulb, CheckCircle2, ChevronRight, Sparkles, Smile, Trash2, Search, Printer, X, Filter } from 'lucide-react';

export default function App() {
  const [progress, setProgress] = useState<LessonProgress>({
    currentStage: 'WARMUP',
    stars: 0,
    completedStages: []
  });

  const [studentName, setStudentName] = useState('');
  const [roleplayScore, setRoleplayScore] = useState<number>(0);
  const [isCertificateGenerated, setIsCertificateGenerated] = useState(false);
  const [showGuideTip, setShowGuideTip] = useState(true);

  // States change name lesson 10
  const [lessonTitle, setLessonTitle] = useState(() => localStorage.getItem('grade3_lesson10_title') || 'BÀI 10: WHAT IS YOUR NAME?');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState('BÀI 10: WHAT IS YOUR NAME?');

  // States Giáo viên lưu trữ bảng điểm (giống Quizziz/Kahoot)
  const [studentRecords, setStudentRecords] = useState<StudentRecord[]>(() => {
    const raw = localStorage.getItem('grade3_lesson10_teacher_records_v1');
    return raw ? JSON.parse(raw) : [];
  });
  
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [teacherPin, setTeacherPin] = useState('');
  const [isTeacherVerified, setIsTeacherVerified] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'timestamp' | 'quizScore' | 'roleplayScore'>('timestamp');
  const [pinError, setPinError] = useState('');

  // Sơ khai âm thanh chào mừng
  useEffect(() => {
    const playIntro = () => {
      try {
        speakPhrases("Hello, kids! Welcome to Grade 3 English Lesson, let's learn how to introduce yourself!");
      } catch (e) {}
    };
    const timer = setTimeout(playIntro, 1000);
    return () => clearTimeout(timer);
  }, []);

  const completeStage = (stage: Stage, starReward: number) => {
    sfx.playCheer();
    setProgress((prev) => {
      const nextCompleted = prev.completedStages.includes(stage)
        ? prev.completedStages
        : [...prev.completedStages, stage];
      
      let nextStage: Stage = prev.currentStage;
      if (stage === 'WARMUP') nextStage = 'VOCAB';
      else if (stage === 'VOCAB') nextStage = 'DIALOGUE';
      else if (stage === 'DIALOGUE') nextStage = 'ROLEPLAY';
      else if (stage === 'ROLEPLAY') nextStage = 'QUIZ';
      else if (stage === 'QUIZ') nextStage = 'CONGRATS';

      return {
        currentStage: nextStage,
        stars: prev.stars + starReward,
        completedStages: nextCompleted
      };
    });
  };

  const traverseStage = (stage: Stage) => {
    sfx.playClick();
    setProgress((prev) => ({
      ...prev,
      currentStage: stage
    }));
  };

  const resetAllProgress = () => {
    sfx.playIncorrect();
    setProgress({
      currentStage: 'WARMUP',
      stars: 0,
      completedStages: []
    });
    setStudentName('');
    setRoleplayScore(0);
    setIsCertificateGenerated(false);
  };

  // Thêm mới thành tích học sinh vào bảng điểm lớp học
  const addStudentRecord = (quizCorrectCount: number) => {
    const totalQuiz = 7;
    const finalStars = progress.stars + quizCorrectCount * 2;
    const newRecord: StudentRecord = {
      id: Math.random().toString(36).substring(2, 11),
      name: studentName.trim() || 'Bé ẩn danh',
      quizScore: quizCorrectCount,
      totalQuizQuestions: totalQuiz,
      roleplayScore: roleplayScore || 92, // Mặc định 92% điểm phát âm nếu chưa làm đóng vai
      starsEarned: finalStars,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    };

    setStudentRecords((prev) => {
      const updated = [newRecord, ...prev];
      localStorage.setItem('grade3_lesson10_teacher_records_v1', JSON.stringify(updated));
      return updated;
    });
  };

  // Xóa kết quả của một học sinh cụ thể
  const deleteRecord = (id: string) => {
    sfx.playIncorrect();
    const confirmed = window.confirm("Thầy cô có chắc chắn muốn xóa điểm của học sinh này?");
    if (confirmed) {
      setStudentRecords((prev) => {
        const filtered = prev.filter(r => r.id !== id);
        localStorage.setItem('grade3_lesson10_teacher_records_v1', JSON.stringify(filtered));
        return filtered;
      });
    }
  };

  // Reset xóa toàn bộ bảng vàng lớp học
  const clearAllRecords = () => {
    sfx.playIncorrect();
    const confirmed = window.confirm("CẢNH BÁO: Hành động này sẽ xóa vĩnh viễn toàn bộ danh sách điểm của cả lớp! Thầy/cô có chắc chắn muốn thực hiện?");
    if (confirmed) {
      setStudentRecords([]);
      localStorage.removeItem('grade3_lesson10_teacher_records_v1');
    }
  };

  // Xác minh mã PIN giáo viên (bảo mật đơn giản)
  const verifyTeacherPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (teacherPin === '1234') {
      sfx.playCorrect();
      setIsTeacherVerified(true);
      setPinError('');
    } else {
      sfx.playIncorrect();
      setPinError('Mã PIN chưa chính xác! Vui lòng kiểm tra lại thiết lập bảo mật.');
    }
  };

  // Xử lý in ấn bảng điểm
  const handlePrint = () => {
    sfx.playClick();
    window.print();
  };

  // Lọc và sắp xếp danh sách kết quả
  const filteredRecords = studentRecords
    .filter(record => record.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortField === 'quizScore') return b.quizScore - a.quizScore;
      if (sortField === 'roleplayScore') return b.roleplayScore - a.roleplayScore;
      return b.id.localeCompare(a.id); // timestamp order (mới nhất lên đầu)
    });

  // Timeline indicator setup
  const STAGES_TIMELINE: { stage: Stage; label: string; icon: string; color: string }[] = [
    { stage: 'WARMUP', label: 'Khởi Động', icon: '🌸', color: 'from-yellow-450 to-amber-500' },
    { stage: 'VOCAB', label: 'Từ Vựng', icon: '🃏', color: 'from-sky-450 to-blue-500' },
    { stage: 'DIALOGUE', label: 'Cinema', icon: '🎭', color: 'from-indigo-405 to-purple-500' },
    { stage: 'ROLEPLAY', label: 'Đóng Vai', icon: '🎙', color: 'from-purple-500 to-pink-500' },
    { stage: 'QUIZ', label: 'Trắc Nghiệm', icon: '🏆', color: 'from-red-400 to-rose-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16 flex flex-col justify-between font-sans selection:bg-yellow-250">
      
      {/* 1. TOP NAV / HEADER */}
      <header className="bg-white border-b-4 border-slate-100 sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <span className="text-4xl animate-bounce">🎒</span>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight select-none">
                Tiếng Anh Lớp 3
              </h1>
              {isEditingTitle ? (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <input
                    type="text"
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        sfx.playCorrect();
                        const val = tempTitle.trim() || 'BÀI 10: WHAT IS YOUR NAME?';
                        setLessonTitle(val);
                        localStorage.setItem('grade3_lesson10_title', val);
                        setIsEditingTitle(false);
                      } else if (e.key === 'Escape') {
                        setIsEditingTitle(false);
                      }
                    }}
                    className="bg-slate-100 border-2 border-teal-300 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-705 font-mono outline-none focus:ring-2 focus:ring-teal-100"
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      sfx.playCorrect();
                      const val = tempTitle.trim() || 'BÀI 10: WHAT IS YOUR NAME?';
                      setLessonTitle(val);
                      localStorage.setItem('grade3_lesson10_title', val);
                      setIsEditingTitle(false);
                    }}
                    className="bg-teal-555 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-[10px] px-2 py-1 font-bold cursor-pointer border-none"
                  >
                    Lưu
                  </button>
                  <button
                    onClick={() => setIsEditingTitle(false)}
                    className="bg-slate-205 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-lg text-[10px] px-2 py-1 font-bold cursor-pointer border-none"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <span
                  onClick={() => {
                    setTempTitle(lessonTitle);
                    setIsEditingTitle(true);
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-teal-650 cursor-pointer block -mt-1.5 font-mono select-none group flex items-center gap-1"
                  title="Nhấn vào để đổi tên bài 10"
                >
                  {lessonTitle} <span className="text-[9px] text-teal-450 opacity-0 group-hover:opacity-100 transition-opacity bg-teal-50 px-1 rounded">✍ Sửa</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Stars widget */}
            <motion.div
              animate={progress.stars > 0 ? { scale: [1, 1.2, 1] } : {}}
              className="bg-amber-100 border-2 border-amber-300 text-amber-900 rounded-full py-1.5 px-4 flex items-center gap-1.5 font-bold shadow-xs select-none"
            >
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span className="text-sm md:text-base font-sans">{progress.stars} Ngôi sao</span>
            </motion.div>

            {/* Nút Bảng Điểm Giáo Viên giống Quizizz */}
            <button
              onClick={() => {
                sfx.playClick();
                setShowTeacherModal(true);
              }}
              className="p-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:brightness-105 hover:shadow text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer border-none"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Bảng Điểm Lớp Học 📊</span>
            </button>

            <button
              id="header-btn-reset"
              onClick={resetAllProgress}
              title="Đặt lại bài học"
              className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl transition-all cursor-pointer shadow-xs font-extrabold text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Học Lại</span>
            </button>
          </div>

        </div>

        {/* 2. TIMELINE NAV BAR FOR KIDS */}
        <div className="bg-slate-50/50 border-t border-slate-100">
          <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between overflow-x-auto gap-2 select-none">
            {STAGES_TIMELINE.map((item, idx) => {
              const isActive = progress.currentStage === item.stage;
              const isCompleted = progress.completedStages.includes(item.stage);
              const isUnlocked = idx === 0 || progress.completedStages.includes(STAGES_TIMELINE[idx - 1].stage);

              return (
                <React.Fragment key={item.stage}>
                  <button
                    id={`timeline-tab-${item.stage}`}
                    disabled={!isUnlocked}
                    onClick={() => traverseStage(item.stage)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all relative whitespace-nowrap outline-none cursor-pointer
                      ${
                        isActive
                          ? 'bg-white shadow-md text-slate-800 ring-2 ring-slate-200'
                          : isCompleted
                          ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                          : isUnlocked
                          ? 'text-slate-600 hover:bg-slate-100'
                          : 'text-slate-350 cursor-not-allowed opacity-50'
                      }
                    `}
                  >
                    <span className="text-lg leading-none">{item.icon}</span>
                    <span className="font-sans leading-none">{item.label}</span>
                    {isCompleted && (
                      <span className="bg-emerald-500 text-white rounded-full p-0.5 text-[8px] leading-none shrink-0 font-sans">
                        ✓
                      </span>
                    )}
                  </button>
                  {idx < STAGES_TIMELINE.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </header>

      {/* 3. MAIN INTERACTIVE CAMPUS */}
      <main className="max-w-5xl mx-auto px-4 py-8 flex-grow w-full">
        
        {/* Playful Guideline banner if visible */}
        {showGuideTip && progress.currentStage !== 'CONGRATS' && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-2xl mb-8 flex justify-between items-start gap-3 shadow-xs">
            <div className="flex gap-2.5 items-start">
              <Lightbulb className="w-5 h-5 text-yellow-600 fill-yellow-100 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h4 className="font-extrabold text-yellow-950 text-sm font-sans">Lời khuyên của chuyên gia giáo dục nhí:</h4>
                <p className="text-xs text-yellow-905 mt-0.5 leading-snug font-sans">
                  Hãy theo thứ tự bài học từ trái qua phải để bé ghi nhớ từ vựng sâu sắc & tập nói thật lưu loát nhé! Đừng quên bật tiếng loa ở thiết bị để nghe rõ phát âm chuẩn.
                </p>
              </div>
            </div>
            <button
              onClick={() => { sfx.playClick(); setShowGuideTip(false); }}
              className="text-yellow-600 font-bold hover:text-yellow-800 text-xs px-1.5 py-0.5 rounded-md hover:bg-yellow-105 transition-colors cursor-pointer border-none bg-transparent"
            >
              Đóng
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={progress.currentStage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            {/* STAGE SECTIONS ROUTER */}
            {progress.currentStage === 'WARMUP' && (
              <WarmUp onComplete={() => completeStage('WARMUP', 4)} />
            )}

            {progress.currentStage === 'VOCAB' && (
              <Vocabulary onComplete={() => completeStage('VOCAB', 4)} />
            )}

            {progress.currentStage === 'DIALOGUE' && (
              <DialogueTheater onComplete={() => completeStage('DIALOGUE', 4)} />
            )}

            {progress.currentStage === 'ROLEPLAY' && (
              <RolePlay
                onComplete={(avgScore) => {
                  setRoleplayScore(avgScore);
                  completeStage('ROLEPLAY', 5);
                }}
              />
            )}

            {progress.currentStage === 'QUIZ' && (
              <QuizGames
                studentName={studentName}
                setStudentName={setStudentName}
                roleplayScore={roleplayScore}
                onComplete={(score) => {
                  addStudentRecord(score);
                  completeStage('QUIZ', score * 2);
                }}
              />
            )}

            {/* CONGRATULATIONS & CERTIFICATE GENERATOR */}
            {progress.currentStage === 'CONGRATS' && (
              <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-yellow-300">
                
                {/* Floating confetti-star floats */}
                <div className="relative">
                  <div className="absolute top-0 inset-x-0 h-40 pointer-events-none overflow-hidden select-none">
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{
                          y: [-20, 200],
                          x: [Math.random() * -100 + 50, Math.random() * 200 - 100],
                          rotate: [0, 360],
                          opacity: [1, 0]
                        }}
                        transition={{
                          duration: 2 + Math.random() * 2,
                          repeat: Infinity,
                          ease: "easeOut"
                        }}
                        className="absolute text-2xl"
                        style={{
                          left: `${Math.random() * 90}%`,
                          top: `-${10 + Math.random() * 30}px`
                        }}
                      >
                        {['⭐', '✨', '🎈', '🎉', '🌸'][i % 5]}
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center mb-4">
                  <span className="text-8xl animate-bounce">🎓✨🏆</span>
                </div>

                <h2 className="text-3xl md:text-4xl font-black text-amber-900 tracking-tight font-sans">
                  Tuyệt Đỉnh Tiếng Anh! 🏁🌈
                </h2>
                <p className="text-slate-500 mt-2 text-sm md:text-base px-6 font-medium">
                  Hoan hô! Bé đã hoàn thành xuất sắc tất cả <b>5 chặng thử thách của Bài học</b>. Bé đã có mặt trên bảng điểm của thầy cô với tổng số điểm là <b>{progress.stars} sao vàng</b>!
                </p>

                {/* Name submit for Award printing */}
                {!isCertificateGenerated ? (
                  <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 my-6 max-w-md mx-auto">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">Nhận chứng chỉ lưu niệm</span>
                    <h4 className="font-bold text-slate-700 text-sm mb-3">Tên in trên chứng chỉ xuất sắc:</h4>
                    
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ví dụ: Thùy Linh"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className="flex-1 bg-white border-2 border-slate-200 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 rounded-xl px-4 py-2.5 font-bold outline-none text-sm font-sans"
                      />
                      <button
                        id="congrats-btn-generate-cert"
                        onClick={() => {
                          if (studentName.trim()) {
                            sfx.playCheer();
                            setIsCertificateGenerated(true);
                          } else {
                            sfx.playIncorrect();
                          }
                        }}
                        disabled={!studentName.trim()}
                        className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md cursor-pointer disabled:cursor-not-allowed shrink-0"
                      >
                        In Chứng Nhận
                      </button>
                    </div>
                  </div>
                ) : (
                  /* THE DIPLOMA AWARD */
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-1 max-w-lg mx-auto my-6"
                  >
                    <div className="bg-amber-50 rounded-2xl p-6 border-8 border-double border-amber-300 relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50 via-white to-amber-50/20 shadow-xl overflow-hidden text-center">
                      <div className="absolute top-0 right-0 bg-red-500 text-white font-extrabold text-[8px] py-1 px-8 uppercase select-none transform rotate-45 translate-x-6 translate-y-3 tracking-widest shadow-xs">
                        SUPER STAR
                      </div>

                      <div className="flex justify-center mb-3">
                        <Award className="w-12 h-12 text-yellow-500" />
                      </div>

                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-widest leading-none">Chứng nhận vinh dự</span>
                      <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight uppercase mt-1 leading-snug">
                        DŨNG SĨ TIẾNG ANH LỚP 3
                      </h3>

                      <div className="h-0.5 bg-slate-200 my-4 max-w-xs mx-auto border-dashed border-t" />

                      <span className="text-xs text-slate-500 font-sans block mb-1">Trao cho Bé yêu:</span>
                      <h4 className="text-2xl md:text-3xl font-extrabold text-amber-500 tracking-tight capitalize py-1.5 px-4 bg-white/50 inline-block rounded-xl border border-amber-250 shadow-inner">
                        {studentName}
                      </h4>

                      <p className="text-[11px] text-slate-500 mt-3 px-6 leading-relaxed max-w-sm mx-auto font-medium">
                        Đã bản lĩnh vượt qua cả 5 thử thách học Từ vựng, xem Video, nói thoại đóng vai đạt <b>{roleplayScore}% độ chuẩn xác</b> và hoàn tất phần thi đạt <b>{progress.stars} sao vàng</b>!
                      </p>

                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-6 pt-4 border-t border-slate-100">
                        <span>Lớp 3 - {lessonTitle}</span>
                        <span>Đạt {progress.stars} ★</span>
                      </div>
                    </div>

                    <button
                      id="congrats-btn-back-cert"
                      onClick={() => { sfx.playClick(); setIsCertificateGenerated(false); }}
                      className="text-xs text-slate-400 font-bold hover:text-slate-600 mt-2 flex items-center justify-center gap-1 mx-auto bg-transparent border-none cursor-pointer"
                    >
                      Nhập tên nhân vật khác ↩
                    </button>
                  </motion.div>
                )}

                {/* Lesson restart option */}
                <div className="flex justify-center gap-4 mt-8 pt-4 border-t border-slate-100">
                  <button
                    id="congrats-btn-full-restart"
                    onClick={resetAllProgress}
                    className="flex items-center gap-1.5 px-6 py-2.5 rounded-full border-2 border-slate-300 hover:bg-slate-50 text-slate-650 font-extrabold text-sm transition-all shadow-sm cursor-pointer bg-white"
                  >
                    <RotateCcw className="w-4 h-4" /> Học Lại Từ Đầu bài
                  </button>
                </div>

              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 4. EXQUISITE TEACHER DASHBOARD (MODAL OVERLAY STYLE LIKE QUIZZIZ) */}
      <AnimatePresence>
        {showTeacherModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-4 border-teal-200"
            >
              
              {/* Header */}
              <div className="bg-gradient-to-r from-teal-505 from-teal-500 to-emerald-600 text-white p-5 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-6 h-6 text-emerald-200" />
                  <div>
                    <h3 className="font-extrabold text-lg md:text-xl text-white font-sans tracking-tight">Khu Vực Quản Lý Điểm Số (Giáo Viên)</h3>
                    <p className="text-[11px] text-teal-100 font-mono">BẢNG VÀNG LƯU TRỮ LỚP HỌC GIỐNG QUIZIZZ / KAHOOT</p>
                  </div>
                </div>
                <button
                  onClick={() => { sfx.playClick(); setShowTeacherModal(false); }}
                  className="bg-teal-700/40 hover:bg-teal-700/65 text-white p-1.5 rounded-full cursor-pointer transition-colors border-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* STAGE T1: VERIFICATION (PIN) */}
              {!isTeacherVerified ? (
                <div className="p-8 text-center max-w-md mx-auto my-6">
                  <span className="text-5xl block mb-3">🔐💼</span>
                  <h4 className="font-extrabold text-slate-800 text-base">Thầy/Cô vui lòng xác nhận danh tính</h4>
                  <p className="text-xs text-slate-500 mt-1 mb-5">
                    Để bảo mật và quản lý thông tin điểm số của học sinh trong lớp, quý Thầy/Cô vui lòng nhập mã PIN bảo mật để truy cập.
                  </p>

                  <form onSubmit={verifyTeacherPin} className="space-y-4">
                    <input
                      type="password"
                      placeholder="Mã PIN giáo viên..."
                      value={teacherPin}
                      onChange={(e) => setTeacherPin(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-200 focus:border-teal-400 focus:ring-4 focus:ring-teal-100 rounded-xl px-4 py-3 font-bold text-center outline-none text-sm tracking-widest placeholder:tracking-normal placeholder:font-medium text-slate-750"
                    />
                    
                    {pinError && (
                      <p className="text-[11px] text-rose-500 font-bold leading-tight bg-rose-50 p-2 rounded-xl border border-rose-100">{pinError}</p>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => { sfx.playClick(); setShowTeacherModal(false); }}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer border-none"
                      >
                        Quay lại học
                      </button>
                      <button
                        type="submit"
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-sm cursor-pointer border-none"
                      >
                        Xác Nhận Để Vào 🔓
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* STAGE T2: MAIN TEACHER METRICS DASHBOARD VIEW */
                <div className="p-6 overflow-y-auto flex-grow flex flex-col">
                  
                  {/* Lesson title management row */}
                  <div className="bg-teal-50/50 border-2 border-dashed border-teal-200 p-4 rounded-2xl mb-5 space-y-2.5 shrink-0 animate-fadeIn">
                    <span className="text-[10px] text-teal-800 font-bold uppercase tracking-widest block font-mono">Quản Lý & Thay Đổi Tên/Tiêu Đề Bài Học</span>
                    <div className="flex flex-col sm:flex-row gap-2.5 items-end">
                      <div className="flex-1 w-full text-left">
                        <label className="text-[11px] font-bold text-slate-500 block mb-1">Nhập tên mới cho Bài học hiển thị trên Trang chủ và Chứng chỉ:</label>
                        <input
                          type="text"
                          value={lessonTitle}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLessonTitle(val);
                            localStorage.setItem('grade3_lesson10_title', val);
                          }}
                          placeholder="Ví dụ: BÀI 10: WHAT'S YOUR NAME?"
                          className="w-full bg-white border border-slate-200 focus:border-teal-400 focus:ring-4 focus:ring-teal-105 rounded-xl px-4 py-2 text-sm font-bold outline-none text-slate-750 font-mono"
                        />
                      </div>
                      <button
                        onClick={() => {
                          sfx.playCorrect();
                        }}
                        className="w-full sm:w-auto bg-teal-500 hover:bg-teal-600 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-sm border-none shrink-0"
                      >
                        Lưu Thay Đổi ✓
                      </button>
                    </div>
                  </div>

                  {/* Top search & Sort controls */}
                  <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-150 shrink-0">
                    
                    {/* Search box */}
                    <div className="relative w-full md:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        placeholder="Tìm kiếm tên học sinh..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-250 focus:border-teal-450 focus:ring-2 focus:ring-teal-50 rounded-xl pl-9.5 pr-4 py-2 font-medium outline-none text-xs text-slate-750"
                      />
                    </div>

                    {/* Filter fields & print action */}
                    <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                      
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
                        <Filter className="w-3.5 h-3.5" />
                        <span>Sắp xếp:</span>
                      </div>

                      <select
                        value={sortField}
                        onChange={(e: any) => setSortField(e.target.value)}
                        className="bg-white border border-slate-250 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none text-slate-700 cursor-pointer"
                      >
                        <option value="timestamp">Mới nhất hoàn thành</option>
                        <option value="quizScore">Điểm trắc nghiệm Quiz</option>
                        <option value="roleplayScore">Điểm phát âm nói</option>
                      </select>

                      <button
                        onClick={handlePrint}
                        className="bg-white hover:bg-slate-50 text-slate-650 border border-slate-250 rounded-xl px-3 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>In Bảng Điểm 🖨</span>
                      </button>

                      <button
                        onClick={clearAllRecords}
                        disabled={studentRecords.length === 0}
                        className="bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-600 border border-rose-200 rounded-xl px-3 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all disabled:cursor-not-allowed shadow-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa Sạch Lớp 🔴</span>
                      </button>
                    </div>

                  </div>

                  {/* Scoreboard Datatable print-ready */}
                  <div className="flex-grow overflow-x-auto border-2 border-slate-100 rounded-2xl bg-white shadow-inner max-h-[360px] overflow-y-auto" id="printable-scoreboard-table">
                    {filteredRecords.length === 0 ? (
                      <div className="text-center py-16 text-slate-400">
                        <span className="text-6xl block mb-2 font-sans text-slate-205">📊🚫</span>
                        <p className="font-extrabold text-sm text-slate-500">Chưa có dữ liệu học sinh làm bài thi</p>
                        <p className="text-xs text-slate-400 mt-0.5">Học sinh hoàn tất Phần trắc nghiệm ở màn hình trước sẽ xuất hiện tại đây!</p>
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs font-sans border-collapse">
                        <thead>
                          <tr className="bg-slate-100/80 text-slate-550 border-b border-slate-150 sticky top-0 md:text-xs">
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider">STT</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider">Tên Học Sinh</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider text-center">Trắc Nghiệm (Quiz)</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider text-center">Phát Âm (Đóng Vai)</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider text-center">Ngôi Sao Vàng</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider">Ngày Giờ NộpBài</th>
                            <th className="py-3 px-4 font-extrabold text-[10px] uppercase tracking-wider text-center">Lựa chọn</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {filteredRecords.map((record, index) => {
                            const quizPercent = Math.round((record.quizScore / record.totalQuizQuestions) * 100);
                            return (
                              <tr key={record.id} className="hover:bg-teal-50/15 transition-colors text-slate-705">
                                <td className="py-3 px-4 text-slate-400 font-mono font-bold">{index + 1}</td>
                                <td className="py-3 px-4 font-sans font-extrabold text-slate-800 capitalize flex items-center gap-1.5">
                                  <span className="text-base">👦</span>
                                  <span>{record.name}</span>
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <span className={`inline-block font-sans font-black px-2.5 py-1 rounded-full text-xs ${
                                    quizPercent >= 80 ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : quizPercent >= 50 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                                  }`}>
                                    {record.quizScore} / {record.totalQuizQuestions} ({quizPercent}%)
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <span className={`inline-block font-sans font-black px-2.5 py-1 rounded-full text-xs ${
                                    record.roleplayScore >= 80 ? 'bg-purple-50 text-purple-700 border border-purple-150' : record.roleplayScore >= 50 ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-700'
                                  }`}>
                                    {record.roleplayScore}%
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <span className="font-black text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full text-xs inline-flex items-center gap-1 border border-amber-100">
                                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                    {record.starsEarned} ★
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-slate-500 font-mono text-[11px] font-bold">{record.timestamp}</td>
                                <td className="py-3 px-4 text-center">
                                  <button
                                    onClick={() => deleteRecord(record.id)}
                                    title="Xóa kết quả học sinh"
                                    className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100/80 text-rose-500 rounded-lg hover:text-rose-700 transition-all border border-rose-100/50 cursor-pointer inline-flex items-center gap-1 font-bold text-[10px]"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Xóa</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {/* Class summarizer widget */}
                  {studentRecords.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5 mt-5.5 pt-4.5 border-t border-slate-100 shrink-0 text-slate-700">
                      <div className="bg-slate-50/80 border border-slate-150 rounded-xl p-3 flex justify-between items-center shadow-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">TỔNG SỐ HỌC SINH</span>
                          <span className="text-xl font-black text-slate-800">{studentRecords.length} bé đã thi</span>
                        </div>
                        <span className="text-3xl">🧑‍🎓</span>
                      </div>

                      <div className="bg-slate-50/80 border border-slate-150 rounded-xl p-3 flex justify-between items-center shadow-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">TRẮC NGHIỆM TRUNG BÌNH</span>
                          <span className="text-xl font-black text-amber-650">
                            {Math.round(studentRecords.reduce((acc, r) => acc + (r.quizScore / r.totalQuizQuestions), 0) / studentRecords.length * 100)}%
                          </span>
                        </div>
                        <span className="text-3xl">🧸</span>
                      </div>

                      <div className="bg-slate-50/80 border border-slate-150 rounded-xl p-3 flex justify-between items-center shadow-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">PHÁT ÂM TRONG LỚP</span>
                          <span className="text-xl font-black text-purple-700">
                            {Math.round(studentRecords.reduce((acc, r) => acc + r.roleplayScore, 0) / studentRecords.length)}% chuẩn
                          </span>
                        </div>
                        <span className="text-3xl">🗣</span>
                      </div>
                    </div>
                  )}

                  {/* Teacher action footer buttons */}
                  <div className="mt-6 flex justify-end gap-2 shrink-0 border-t border-slate-100 pt-4.5">
                    <button
                      onClick={() => { sfx.playClick(); setIsTeacherVerified(false); }}
                      className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200.px-4.py-2 rounded-xl text-xs font-bold cursor-pointer inline-block py-2 px-4 shadow-xs"
                    >
                      Khóa Giao Diện Giáo Viên 🔒
                    </button>
                    <button
                      onClick={() => { sfx.playClick(); setShowTeacherModal(false); }}
                      className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-6 py-2 rounded-xl text-xs shadow-md transition-all cursor-pointer border-none"
                    >
                      Đóng Báo Cáo & Quay Lại Học
                    </button>
                  </div>

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Styled custom printing layout to keep print look like official report */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-scoreboard-table, #printable-scoreboard-table * {
            visibility: visible !important;
            color: #000 !important;
            background: #fff !important;
          }
          #printable-scoreboard-table {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-height: none !important;
            overflow-y: visible !important;
            border: none !important;
            box-shadow: none !important;
          }
          tbody tr {
            page-break-inside: avoid !important;
          }
          /* Hide delete action column while printing scorecards */
          th:last-child, td:last-child {
            display: none !important;
          }
        }
      `}</style>

      {/* 5. FOOTER */}
      <footer className="max-w-4xl mx-auto px-4 mt-10 text-center select-none font-sans pb-8">
        <p className="text-xs text-slate-400 font-medium">
          Dự án Dạy học tương tác Tiếng Anh lớp 3
        </p>
        <p className="text-[10px] text-slate-400/80 mt-1.5 font-mono flex items-center justify-center gap-1">
          <span>💖 Người tạo:</span>
          <span className="font-bold text-teal-600 bg-teal-50/70 px-1.5 py-0.5 rounded-full border border-teal-100 hover:scale-105 transition-transform inline-block">Teacher Linh</span>
        </p>
      </footer>
    </div>
  );
}
