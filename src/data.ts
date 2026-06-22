/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Word, DialogueLine } from './types';

export const VOCABULARY: Word[] = [
  {
    term: 'name',
    phonetic: '/neɪm/',
    meaning: 'Tên, danh tính',
    image: '/src/assets/images/nametag_tom_1782097476788.jpg',
    example: 'What is your name?',
    exampleMeaning: 'Tên của bạn là gì?'
  },
  {
    term: 'nice',
    phonetic: '/naɪs/',
    meaning: 'Vui vẻ, tử tế, tốt đẹp',
    image: '/src/assets/images/friendly_smile_1782097489788.jpg',
    example: 'Nice to meet you!',
    exampleMeaning: 'Rất vui được gặp bạn!'
  },
  {
    term: 'meet',
    phonetic: '/miːt/',
    meaning: 'Gặp gỡ, làm quen',
    image: '/src/assets/images/meet_friends_1782097506594.jpg',
    example: 'I meet my friends at school.',
    exampleMeaning: 'Tớ gặp các bạn của tớ ở trường.'
  },
  {
    term: 'old',
    phonetic: '/əʊld/',
    meaning: 'Số tuổi, đã qua sử dụng, cũ',
    image: '/src/assets/images/birthday_six_1782097520420.jpg',
    example: 'How old are you?',
    exampleMeaning: 'Bạn bao nhiêu tuổi rồi?'
  }
];

export const DIALOGUE: DialogueLine[] = [
  {
    id: 1,
    character: 'Tom',
    text: 'My name is Tom.',
    translation: 'Tên của tớ là Tom.',
    avatar: '👦'
  },
  {
    id: 2,
    character: 'Tom',
    text: 'What is your name?',
    translation: 'Tên của bạn là gì?',
    avatar: '👦'
  },
  {
    id: 3,
    character: 'Ben',
    text: 'My name is Ben.',
    translation: 'Tên của tớ là Ben.',
    avatar: '🧒'
  },
  {
    id: 4,
    character: 'Tom',
    text: 'Nice to meet you, Ben.',
    translation: 'Rất vui được gặp cậu, Ben.',
    avatar: '👦'
  },
  {
    id: 5,
    character: 'Ben',
    text: 'Nice to meet you, too.',
    translation: 'Tớ cũng rất vui được gặp cậu.',
    avatar: '🧒'
  },
  {
    id: 6,
    character: 'Tom',
    text: 'How old are you?',
    translation: 'Cậu bao nhiêu tuổi rồi?',
    avatar: '👦'
  },
  {
    id: 7,
    character: 'Ben',
    text: 'I am six years old.',
    translation: 'Tớ sáu tuổi rồi.',
    avatar: '🧒'
  },
  {
    id: 8,
    character: 'Ben',
    text: 'What about you?',
    translation: 'Còn cậu thì sao?',
    avatar: '🧒'
  },
  {
    id: 9,
    character: 'Tom',
    text: 'I am six years old, too.',
    translation: 'Tớ cũng sáu tuổi rồi.',
    avatar: '👦'
  }
];

export const COVER_IMAGE = '/src/assets/images/lesson_cover_1782097463302.jpg';

// Helper to let synthesis say english phrases clearly
export function speakPhrases(text: string) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Stop playing previous voice
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    
    // Tiêu chuẩn giọng nói truyền cảm của giáo viên: Chậm rãi (0.75), giọng điệu ấm áp chuẩn mực (pitch = 1.0)
    utterance.rate = 0.75; 
    utterance.pitch = 1.0; 

    // Tìm kiếm giọng nữ sư phạm chất lượng cao phổ biến trong các hệ điều hành
    const voices = window.speechSynthesis.getVoices();
    const findTeacherVoice = () => {
      const enVoices = voices.filter(v => v.lang.startsWith('en'));
      if (enVoices.length === 0) return null;

      // Danh mục các tên giọng nữ ấm áp, thanh mảnh chuẩn giáo dục
      const femaleTeacherKeywords = [
        'samantha',       // macOS/iOS - giọng nữ cực hay, ấm áp
        'microsoft aria', // Edge - giọng nữ cực tự nhiên
        'microsoft zira', // Windows - giọng nữ quen thuộc
        'google us english', // Chrome - giọng nữ chuẩn Mỹ
        'microsoft susan',
        'karen',          // Giọng nữ Úc rất dễ nghe
        'hazel',          // Giọng nữ Anh ấm áp
        'moira',
        'tessa',
        'victoria',
        'female',
        'girl'
      ];

      for (const keyword of femaleTeacherKeywords) {
        const found = enVoices.find(v => v.name.toLowerCase().includes(keyword));
        if (found) return found;
      }

      // Ưu tiên giọng US làm chuẩn mực dạy học
      const usVoice = enVoices.find(v => v.lang.toLowerCase().includes('us'));
      if (usVoice) return usVoice;

      return enVoices[0];
    };

    const targetVoice = findTeacherVoice();
    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}
