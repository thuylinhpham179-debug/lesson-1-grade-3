/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DIALOGUE, speakPhrases } from '../data';
import { sfx } from './SoundEffects';
import { Users, Mic, Star, Sparkles, Volume2, CheckCircle2, Award, Info } from 'lucide-react';

interface RolePlayProps {
  onComplete: (averageRoleplayScore: number) => void;
}

interface PronunciationResult {
  score: number;
  feedback: string;
  matchedWords: string[];
}

// Chấm điểm phát âm chuẩn dựa trên sự trùng khớp từ vựng
export function calculatePronunciationScore(original: string, recognized: string): PronunciationResult {
  const cleanStr = (s: string) => s.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").replace(/\s+/g, " ").trim();
  const origClean = cleanStr(original);
  const recClean = cleanStr(recognized);
  
  if (!recClean) {
    return {
      score: 0,
      feedback: "Bé chưa nói gì hoặc mic chưa nhận được giọng bé. Bé hãy thử lại nhé! 🎙",
      matchedWords: []
    };
  }
  
  const origWords = origClean.split(" ");
  const recWords = recClean.split(" ");
  
  let matchCount = 0;
  const matchedWords: string[] = [];
  
  origWords.forEach(word => {
    if (recWords.includes(word)) {
      matchCount++;
      matchedWords.push(word);
    } else {
      // Cho phép lệch 1 ký tự đối với các từ dài hơn 3 ký tự
      const isClose = recWords.some(rWord => {
        if (Math.abs(word.length - rWord.length) > 1) return false;
        let diffs = 0;
        for (let i = 0; i < Math.min(word.length, rWord.length); i++) {
          if (word[i] !== rWord[i]) diffs++;
        }
        diffs += Math.abs(word.length - rWord.length);
        return diffs <= 1;
      });
      
      if (isClose) {
        matchCount += 0.8;
        matchedWords.push(word);
      }
    }
  });
  
  const percentRaw = (matchCount / origWords.length) * 100;
  const score = Math.min(100, Math.max(0, Math.round(percentRaw)));
  
  let feedback = "";
  if (score === 100) {
    feedback = "Hoàn hảo! Bé phát âm chuẩn 100% người bản xứ luôn nhé! 🎉⭐🔴";
  } else if (score >= 80) {
    feedback = "Tuyệt vời! Bé nói cực kỳ chuẩn và rõ ràng lắm! 🌟";
  } else if (score >= 50) {
    feedback = "Khá tốt! Bé cố gắng nói to, chậm rãi và rõ ràng hơn chút nữa nhé! 👍";
  } else {
    feedback = "Bé hãy bấm nút 'Nghe mẫu 🔊' rồi luyện đọc to rõ lại nhé! 💪";
  }
  
  return { score, feedback, matchedWords };
}

export default function RolePlay({ onComplete }: RolePlayProps) {
  const [selectedRole, setSelectedRole] = useState<'Tom' | 'Ben' | null>(null);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  
  // States chấm điểm ghi âm phát âm chuẩn
  const [currentScore, setCurrentScore] = useState<number | null>(null);
  const [currentFeedback, setCurrentFeedback] = useState('');
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [lineScores, setLineScores] = useState<Record<number, number>>({});
  
  const [isDone, setIsDone] = useState(false);
  const [kidsSpeechLog, setKidsSpeechLog] = useState<Record<number, string>>({});
  const [micError, setMicError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsRecording(true);
        setRecognizedText('');
        setCurrentScore(null);
        setCurrentFeedback('');
        setMatchedWords([]);
        setMicError(null);
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setRecognizedText(text);
        setKidsSpeechLog(prev => ({ ...prev, [currentLineIndex]: text }));
        
        // Chấm điểm ghi âm chuẩn
        const evalResult = calculatePronunciationScore(DIALOGUE[currentLineIndex].text, text);
        setCurrentScore(evalResult.score);
        setCurrentFeedback(evalResult.feedback);
        setMatchedWords(evalResult.matchedWords);
        
        setLineScores(prev => ({ ...prev, [currentLineIndex]: evalResult.score }));
        
        if (evalResult.score >= 50) {
          sfx.playCorrect();
        } else {
          sfx.playIncorrect();
        }
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        const errType = event.error;
        if (errType === 'not-allowed' || errType === 'permission-denied') {
          setMicError('Quyền truy cập micro đã bị chặn. Hãy bấm biểu tượng 🔒 hoặc 🎙️ bên trái địa chỉ web trên trình duyệt để chọn "Cho phép (Allow)" Microphone, hoặc mở ứng dụng bằng Tab mới ở góc phải phía trên để cấp quyền dễ dàng nhất!');
        } else if (errType === 'no-speech') {
          setMicError('Không nghe thấy giọng bé nói. Bé hãy bật lại micro, đọc to, rõ ràng và chậm hơn nhé!');
        } else if (errType === 'network') {
          setMicError('Lỗi kết nối mạng cần thiết cho nhận diện giọng nói. Bé vui lòng thử lại nhé!');
        } else {
          setMicError(`Lỗi kết nối micro (${errType}). Bé hãy sử dụng nút "Bỏ qua câu thoại này" hoặc đổi trình duyệt/mở tab mới nhé!`);
        }
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, [currentLineIndex]);

  // Handle computer's voice turn
  useEffect(() => {
    if (!selectedRole || isDone) return;

    const currentLine = DIALOGUE[currentLineIndex];
    if (currentLine.character !== selectedRole) {
      // It is the computer's turn! Auto speak
      const timer = setTimeout(() => {
        speakPhrases(currentLine.text);
        // After computer speaks, transition automatically to the user's turn
        const nextTimer = setTimeout(() => {
          if (currentLineIndex + 1 < DIALOGUE.length) {
            setCurrentLineIndex(prev => prev + 1);
            // Reset các thông tin chấm điểm cho lượt tiếp theo
            setCurrentScore(null);
            setRecognizedText('');
            setCurrentFeedback('');
            setMatchedWords([]);
          } else {
            setIsDone(true);
            sfx.playCheer();
          }
        }, 2200);
        return () => clearTimeout(nextTimer);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [selectedRole, currentLineIndex, isDone]);

  const handleStartRoleplay = (role: 'Tom' | 'Ben') => {
    sfx.playCorrect();
    setSelectedRole(role);
    setCurrentLineIndex(0);
    setIsDone(false);
    setKidsSpeechLog({});
    setRecognizedText('');
    setCurrentScore(null);
    setCurrentFeedback('');
    setMatchedWords([]);
    setLineScores({});
    setMicError(null);
  };

  const startListening = async () => {
    setMicError(null);
    
    // Yêu cầu quyền truy cập micro rõ ràng qua getUserMedia để ép trình duyệt hiện bảng hỏi cho phép
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Tắt luồng âm thanh ngay lập tức sau khi được cấp quyền để nhường chỗ cho Web Speech API
        stream.getTracks().forEach(track => track.stop());
      } catch (err: any) {
        console.error('Microphone permission denied:', err);
        setMicError('Không mở được microphone. Bé hãy nhấn nút ổ khóa 🔒 bên cạnh địa chỉ trang web và chọn "Cho phép (Allow)" Microphone, hoặc bấm nút "Mở tab mới ↗" góc trên để ghi âm dễ dàng nhất nhé!');
        return;
      }
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('Failed to start recognition engine:', e);
      }
    } else {
      // Simulate speech evaluation if mic API is restricted
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        const line = DIALOGUE[currentLineIndex];
        
        // Sinh điểm nói giả lập sinh động cho các bé đạt trải nghiệm vui vẻ
        const mockScore = Math.floor(Math.random() * 12) + 88; // 88% đến 100%
        setRecognizedText(line.text);
        setKidsSpeechLog(prev => ({ ...prev, [currentLineIndex]: line.text }));
        
        const evalResult = calculatePronunciationScore(line.text, line.text);
        evalResult.score = mockScore;
        if (mockScore === 100) {
          evalResult.feedback = "Chất lượng hoàn hảo! Bé phát âm cực chuẩn xác 100% luôn! 🏆⭐🔴";
        } else if (mockScore >= 92) {
          evalResult.feedback = "Tuyệt vời vinh dự! Bé phát âm rất rõ ràng và chuẩn bản xứ! 🌟";
        } else {
          evalResult.feedback = "Khá tốt! Bé cố gắng nói to chậm rãi hơn chút nữa nhé! 👍";
        }
        
        setCurrentScore(mockScore);
        setCurrentFeedback(evalResult.feedback);
        setMatchedWords(evalResult.matchedWords);
        
        setLineScores(prev => ({ ...prev, [currentLineIndex]: mockScore }));
        sfx.playCorrect();
      }, 1500);
    }
  };

  const handleManualSuccess = () => {
    sfx.playStar();
    const line = DIALOGUE[currentLineIndex];
    setKidsSpeechLog(prev => ({ ...prev, [currentLineIndex]: line.text }));
    
    // Gán điểm tượng trưng 85 khi bé chọn bỏ qua đóng vai thủ công
    setLineScores(prev => ({ ...prev, [currentLineIndex]: 85 }));
    
    if (currentLineIndex + 1 < DIALOGUE.length) {
      setCurrentLineIndex(prev => prev + 1);
      setRecognizedText('');
      setCurrentScore(null);
      setCurrentFeedback('');
      setMatchedWords([]);
    } else {
      setIsDone(true);
      sfx.playCheer();
    }
  };

  const handleNextLineUser = () => {
    sfx.playClick();
    if (currentLineIndex + 1 < DIALOGUE.length) {
      setCurrentLineIndex(prev => prev + 1);
      setRecognizedText('');
      setCurrentScore(null);
      setCurrentFeedback('');
      setMatchedWords([]);
    } else {
      setIsDone(true);
      sfx.playCheer();
    }
  };

  const handleResetRoleplay = () => {
    sfx.playClick();
    setSelectedRole(null);
    setCurrentLineIndex(0);
    setIsDone(false);
    setCurrentScore(null);
    setRecognizedText('');
    setCurrentFeedback('');
    setMatchedWords([]);
    setLineScores({});
    setMicError(null);
  };

  const getAverageScore = () => {
    const scores = Object.values(lineScores) as number[];
    if (scores.length === 0) return 92;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  };

  // Helper properties
  const isSpeechSupported = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const currentLine = DIALOGUE[currentLineIndex];
  const isKidsTurn = selectedRole && currentLine && currentLine.character === selectedRole;

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl border-4 border-purple-200 max-w-4xl mx-auto">
      
      {/* Step Header */}
      <div className="text-center mb-6">
        <span className="bg-purple-100 text-purple-850 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1 animate-pulse">
          <Users className="w-3.5 h-3.5" /> Luyện Nói Câu & Đóng Vai Tương Tác
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2 font-sans tracking-tight">
          Bé Tập Làm Diễn Viên Nhí! 🎭🎙
        </h2>
        <p className="text-slate-500 text-sm md:text-base mt-1">
          Lựa chọn đóng vai bạn <b>Tom</b> hoặc <b>Ben</b>. Máy tính sẽ đóng vai người bạn còn lại để trò chuyện với bé!
        </p>
      </div>

      {/* STAGE A: SELECTION */}
      {!selectedRole ? (
        <div className="max-w-xl mx-auto my-8 animate-fadeIn">
          <h3 className="text-center font-bold text-slate-700 text-lg mb-6">Bé muốn làm nhân vật nào? 👇</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Play as Tom */}
            <motion.button
              id="roleplay-select-tom"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStartRoleplay('Tom')}
              className="bg-sky-50 hover:bg-sky-100 border-4 border-sky-300 text-sky-900 rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-md cursor-pointer select-none"
            >
              <span className="text-7xl md:text-8xl mb-3">👦</span>
              <span className="text-xl font-extrabold font-sans">Đóng Vai Tom</span>
              <p className="text-xs text-slate-500 mt-2 italic px-3">
                Bé sẽ nói các câu: "My name is Tom", "Nice to meet you",...
              </p>
            </motion.button>

            {/* Play as Ben */}
            <motion.button
              id="roleplay-select-ben"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStartRoleplay('Ben')}
              className="bg-amber-50 hover:bg-amber-100 border-4 border-amber-300 text-amber-900 rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-md cursor-pointer select-none"
            >
              <span className="text-7xl md:text-8xl mb-3">🧒</span>
              <span className="text-xl font-extrabold font-sans">Đóng Vai Ben</span>
              <p className="text-xs text-slate-500 mt-2 italic px-3">
                Bé sẽ nói các câu: "My name is Ben", "I am six years old",...
              </p>
            </motion.button>
          </div>
        </div>
      ) : !isDone ? (
        
        /* STAGE B: ACTIVE ROLEPLAY MATCHPLAY */
        <div className="my-6 max-w-2xl mx-auto animate-fadeIn">
          
          {/* Active scene indicators */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border-2 border-slate-100 mb-6 font-sans">
            <span className="text-slate-500 text-xs font-bold">
              Vai của bé: <b className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">{selectedRole}</b>
            </span>

            <div className="flex items-center gap-1">
              {DIALOGUE.map((line, idx) => {
                const isPassed = idx < currentLineIndex;
                const isCurrent = idx === currentLineIndex;

                return (
                  <div
                    key={line.id}
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white
                      ${
                        isPassed
                          ? 'bg-emerald-500'
                          : isCurrent
                          ? 'bg-purple-600 animate-pulse scale-110'
                          : 'bg-slate-200'
                      }
                    `}
                    title={line.character}
                  >
                    {isPassed ? '✓' : isCurrent ? '★' : ''}
                  </div>
                );
              })}
            </div>

            <button
              id="roleplay-btn-quit"
              onClick={handleResetRoleplay}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold bg-white border border-slate-200 px-3 py-1 rounded-lg cursor-pointer"
            >
              Đổi vai khác
            </button>
          </div>

          <div className="bg-slate-100/60 rounded-3xl p-6 border-4 border-dashed border-slate-300 min-h-[280px] flex flex-col justify-between items-center text-center relative overflow-hidden">
            
            {/* Visual Arena of Speaking */}
            <div className="w-full flex justify-center items-center gap-4 mb-4">
              <div className="flex flex-col items-center">
                <div className={`text-5xl p-2 bg-white rounded-full border-2 shadow-xs
                  ${currentLine.character === 'Tom' ? 'border-indigo-400' : 'border-slate-200'}`}
                >
                  👦
                </div>
                <span className="text-xs font-bold text-slate-500 mt-1">Tom</span>
              </div>

              <div className="h-0.5 w-12 bg-slate-300 border-dashed border-t" />

              <div className="flex flex-col items-center">
                <div className={`text-5xl p-2 bg-white rounded-full border-2 shadow-xs
                  ${currentLine.character === 'Ben' ? 'border-amber-400' : 'border-slate-200'}`}
                >
                  🧒
                </div>
                <span className="text-xs font-bold text-slate-500 mt-1">Ben</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentLineIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="my-3 w-full flex-grow flex flex-col justify-center items-center"
              >
                {isKidsTurn ? (
                  /* USER KIDS TURN */
                  <div className="bg-purple-50/80 border-4 border-purple-400 rounded-2xl p-5 w-full max-w-md shadow-md">
                    <span className="bg-purple-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider block w-max mx-auto mb-2 animate-bounce">
                      Đến lượt bé nói! 🎙
                    </span>
                    
                    {/* Từ vựng highlight để bé nhìn trực quan từ nào nói đúng */}
                    <div className="flex flex-wrap justify-center gap-1.5 text-xl md:text-2xl font-extrabold text-purple-950 tracking-tight leading-tight mb-2 font-sans">
                      "{currentLine.text.split(" ").map((word, wIdx) => {
                        const cleanWord = word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "");
                        const isWordMatched = matchedWords.includes(cleanWord);
                        return (
                          <span
                            key={wIdx}
                            className={`px-1 py-0.5 rounded ${
                              currentScore !== null
                                ? isWordMatched
                                  ? 'text-emerald-600 bg-emerald-100/80'
                                  : 'text-rose-500 bg-rose-100/50 line-through'
                                : ''
                            }`}
                          >
                            {word}
                          </span>
                        );
                      })}"
                    </div>
                    
                    <p className="text-xs text-slate-500 italic">
                      ({currentLine.translation})
                    </p>
                  </div>
                ) : (
                  /* COMPUTER TURN */
                  <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-5 max-w-md transition-opacity">
                    <span className="bg-slate-400 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider block w-max mx-auto mb-2">
                      Loa máy tính nói... 🔊
                    </span>
                    <h3 className="text-lg md:text-xl font-bold text-slate-400 tracking-tight leading-tight">
                      "{currentLine.text}"
                    </h3>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Speaking actions and feedback blocks */}
            {isKidsTurn ? (
              <div className="w-full mt-4">
                <div className="flex flex-col items-center justify-center gap-3">
                  
                  {/* Huge Microphone Action circle */}
                  <div className="flex items-center gap-4">
                    <motion.button
                      id="roleplay-btn-mic"
                      onClick={startListening}
                      animate={isRecording ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] } : {}}
                      transition={isRecording ? { repeat: Infinity, duration: 1 } : {}}
                      className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer select-none transition-colors duration-200
                        ${isRecording ? 'bg-rose-500 ring-8 ring-rose-200' : 'bg-purple-600 hover:bg-purple-700 ring-4 ring-purple-100'}`}
                      title={isSpeechSupported ? 'Nhấp nói bằng Micro' : 'Giả lập nói'}
                    >
                      <Mic className="w-8 h-8" />
                    </motion.button>
                  </div>

                  <p className="text-xs text-slate-500 px-6 leading-tight font-medium">
                    {isRecording 
                      ? 'Đang lắng nghe! Bé hãy đọc to câu thoại bằng tiếng Anh nhé!' 
                      : 'Hãy bấm Micro và phát âm thật chuẩn xác để máy chấm điểm cho bé!'}
                  </p>

                  {micError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 max-w-md text-left flex items-start gap-2 select-none animate-fadeIn mt-2">
                      <span className="text-base select-none">⚠️</span>
                      <div>
                        <p className="font-bold mb-0.5">Lưu ý gỡ lỗi Micro:</p>
                        <p className="leading-snug text-[11px] text-rose-700">{micError}</p>
                      </div>
                    </div>
                  )}

                  {/* Chấm điểm phát âm chuẩn UI cực kỳ chuyên nghiệp */}
                  {currentScore !== null && (
                    <motion.div
                      initial={{ scale: 0.92, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white border-2 border-purple-100 text-slate-800 p-4 rounded-2xl shadow-md max-w-md w-full text-center"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-400">ĐỘ CHUẨN XÁC PHÁT ÂM:</span>
                        <span className={`text-base font-black ${
                          currentScore >= 80 ? 'text-emerald-600' : currentScore >= 50 ? 'text-amber-500' : 'text-rose-500'
                        }`}>
                          {currentScore}%
                        </span>
                      </div>
                      
                      {/* Thanh đo điểm màu động */}
                      <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden mb-3.5 border border-slate-200">
                        <div
                          className={`h-full transition-all duration-500 ${
                            currentScore >= 80 ? 'bg-gradient-to-r from-emerald-400 to-green-500' : currentScore >= 50 ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${currentScore}%` }}
                        />
                      </div>

                      <div className="flex items-start gap-2 text-left bg-purple-50/50 p-2.5 rounded-xl text-xs border border-purple-100">
                        <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-purple-950 font-sans">{currentFeedback}</p>
                          {recognizedText && (
                            <p className="text-slate-500 mt-1">Máy nhận được: <b className="text-purple-750">"{recognizedText}"</b></p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex justify-center">
                        <button
                          id="roleplay-confirm-next-btn"
                          onClick={handleNextLineUser}
                          className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold px-6 py-2 rounded-xl text-xs shadow-md active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          Đồng Ý Nói Câu Tiếp Theo ✨
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Accessible Fallback bypass */}
                  {currentScore === null && (
                    <div className="pt-2 border-t border-slate-200 w-full max-w-xs flex flex-col gap-1.5">
                      <button
                        id="roleplay-btn-fallback-complete"
                        onClick={handleManualSuccess}
                        className="text-xs font-bold text-slate-550 hover:text-indigo-600 bg-white border border-slate-300 rounded-lg py-1.5 hover:border-indigo-300 transition-colors cursor-pointer shadow-xs"
                      >
                        Bé nói xong rồi! (Bỏ qua câu thoại này ⭐)
                      </button>
                      
                      <button
                        id="roleplay-speaker-model-btn"
                        onClick={() => speakPhrases(currentLine.text)}
                        className="text-xs font-black text-indigo-500 flex items-center justify-center gap-1 bg-indigo-50 hover:bg-indigo-100 py-1.5 rounded-lg border border-indigo-200 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-indigo-650" /> Nghe phát âm mẫu chuẩn 🔊
                      </button>
                    </div>
                  )}

                </div>
              </div>
            ) : (
              <div className="w-full text-center py-6 text-xs text-slate-400 italic">
                Hãy chú ý lắng nghe máy phát âm để bé sẵn sàng câu thoại của mình nhé...
              </div>
            )}

          </div>

        </div>
      ) : (
        
        /* STAGE C: DONE CONGRATS SCREEN */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl border-4 border-dashed border-purple-400 max-w-lg mx-auto"
        >
          <div className="flex justify-center mb-4">
            <span className="text-7xl animate-bounce">🏆🌟🎙</span>
          </div>

          <h3 className="text-2xl md:text-3xl font-extrabold text-purple-900 font-sans">
            Diễn Viên Nhí Xuất Sắc! 🎉
          </h3>
          <p className="text-slate-650 mt-2 px-6 text-sm md:text-base leading-snug">
            Bé đã hoàn thành xuất sắc đoạn đóng vai nói <b>{selectedRole}</b>! Tích lũy được thêm <b>5 ngôi sao vàng</b>!
          </p>

          <div className="my-5 bg-white border-2 border-purple-200 p-4 rounded-xl max-w-xs mx-auto text-center">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Điểm phát âm trung bình</span>
            <div className="flex items-center justify-center gap-2 mt-1 bg-purple-50 py-2 rounded-xl border border-purple-100">
              <Award className="w-6 h-6 text-purple-650" />
              <span className="text-3xl font-black text-purple-900 font-sans">
                {getAverageScore()}%
              </span>
            </div>
          </div>

          {/* Speaks history logging summary */}
          <div className="my-5 bg-white/70 p-4 rounded-xl border border-purple-200 text-left text-xs max-w-sm mx-auto max-h-[140px] overflow-y-auto">
            <span className="font-bold text-slate-400 block mb-1 uppercase tracking-wider text-[9px]">Lịch sử đối thoại của bé</span>
            <div className="space-y-1">
              {DIALOGUE.filter(l => l.character === selectedRole).map((line, idx) => {
                const specScore = lineScores[line.id - 1] || 90;
                return (
                  <div key={line.id} className="flex gap-1.5 items-start justify-between border-b border-purple-50 pb-1">
                    <div className="flex gap-1.5 items-start">
                      <span className="text-emerald-500 shrink-0">✔</span>
                      <p className="text-slate-650 font-sans">
                        "{line.text}"
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                      {specScore}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-6 px-6">
            <button
              id="roleplay-btn-restart-flow"
              onClick={handleResetRoleplay}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-slate-350 hover:bg-slate-100 text-slate-600 font-bold text-sm transition-all shadow-sm w-full sm:w-auto justify-center cursor-pointer"
            >
              Chọn Đóng Vai Khác
            </button>
            <button
              id="roleplay-btn-quiz-transition"
              onClick={() => onComplete(getAverageScore())}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all text-base w-full sm:w-auto cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-yellow-250 fill-yellow-200 animate-pulse" />
              Chơi Game Giải Đố!
            </button>
          </div>
        </motion.div>
      )}

    </div>
  );
}
