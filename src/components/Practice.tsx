/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, CheckCircle2, AlertCircle, RefreshCw, Star, ArrowRight, BookOpen, ThumbsUp, Home, Smile, ArrowLeft } from 'lucide-react';
import { Topic, VocabularyItem, ExerciseType } from '../types';

interface PracticeProps {
  topic: Topic;
  mode: 'practice' | 'quiz';
  onFinishPractice: (starsEarned: number, correctAnswers: number, incorrectAnswers: number) => void;
  onGoBack: () => void;
  initialExercise?: ExerciseType;
}

export default function Practice({ topic, mode, onFinishPractice, onGoBack, initialExercise }: PracticeProps) {
  const words = topic.vocab;
  const [exerciseType, setExerciseType] = useState<ExerciseType>(initialExercise || 'choose-picture');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [options, setOptions] = useState<VocabularyItem[]>([]);
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'completed'>(
    initialExercise ? 'playing' : 'intro'
  );

  // Flashcards state
  const [isFlipped, setIsFlipped] = useState(false);

  // Matching game states
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [selectedEmojiId, setSelectedEmojiId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // wordId -> emojiId
  const [feedbackMatchState, setFeedbackMatchState] = useState<'none' | 'success' | 'alert'>('none');

  // Missing letter state
  const [missingLetterCorrect, setMissingLetterCorrect] = useState<string>('');
  const [missingLetterOptions, setMissingLetterOptions] = useState<string[]>([]);
  const [missingLetterIndex, setMissingLetterIndex] = useState<number>(1); // Index of missing letter

  // Drag and drop state
  const [isDragOver, setIsDragOver] = useState(false);

  // New games: Memory cards state
  interface MemoryCard {
    uniqueId: string;
    id: string; // original vocabItem id
    type: 'word' | 'image';
    content: string; // word string or emoji
    isFlipped: boolean;
    isMatched: boolean;
  }
  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<string[]>([]); // holds uniqueIds

  // Bingo state
  interface BingoCell {
    id: string;
    word: string;
    emoji: string;
    isStamped: boolean;
  }
  const [bingoBoard, setBingoBoard] = useState<BingoCell[]>([]);
  const [bingoWordsToCall, setBingoWordsToCall] = useState<VocabularyItem[]>([]);
  const [bingoCurrentWord, setBingoCurrentWord] = useState<VocabularyItem | null>(null);

  // Word Puzzle state
  interface PuzzleLetter {
    uniqueId: string;
    letter: string;
    isUsed: boolean;
  }
  const [puzzleLetters, setPuzzleLetters] = useState<PuzzleLetter[]>([]);
  const [puzzlePlacedLetters, setPuzzlePlacedLetters] = useState<string[]>([]);

  // Vocab Race state
  const [raceActive, setRaceActive] = useState(false);
  const [raceScore, setRaceScore] = useState(0); // 0 to 5 to cross finish line
  const [raceTimeRemaining, setRaceTimeRemaining] = useState(25);
  const [raceOptions, setRaceOptions] = useState<VocabularyItem[]>([]);

  // TTS Speech feedback
  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1.35;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const playChime = (correct: boolean) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = correct ? "Yes! Awesome!" : "Try again, you can do it!";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = correct ? 1.4 : 1.25;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Generate question options
  const setupQuestion = () => {
    setIsAnswerChecked(false);
    setSelectedAnswer(null);
    setIsFlipped(false);

    if (words.length === 0) return;

    if (exerciseType === 'choose-picture' || exerciseType === 'listen-choose' || exerciseType === 'drag-and-drop') {
      const currentWord = words[currentQuestionIdx];
      // Generate options: 1 correct + 2 random incorrect
      const filtered = words.filter((w) => w.id !== currentWord.id);
      const shuffledFiltered = [...filtered].sort(() => 0.5 - Math.random());
      const chosenIncorrect = shuffledFiltered.slice(0, Math.min(2, shuffledFiltered.length));
      const combined = [currentWord, ...chosenIncorrect].sort(() => 0.5 - Math.random());
      setOptions(combined);

      // Autoplay voice if listen-choose
      if (exerciseType === 'listen-choose') {
        setTimeout(() => {
          speakWord(currentWord.word);
        }, 500);
      }
    }

    if (exerciseType === 'missing-letters') {
      const currentWord = words[currentQuestionIdx];
      const wordStr = currentWord.word;
      
      // Choose a random letter index that is comfortable (not space or symbols)
      // Pick middle letter
      let idx = Math.floor(wordStr.length / 2);
      if (wordStr[idx] === ' ' && idx > 0) idx--;

      const targetLetter = wordStr[idx].toLowerCase();
      setMissingLetterIndex(idx);
      setMissingLetterCorrect(targetLetter);

      // Generate letter choices: target letter + 3 random alphabet letters
      const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
      const incorrectLetters = alphabet.filter((l) => l !== targetLetter).sort(() => 0.5 - Math.random()).slice(0, 3);
      const mixedLetters = [targetLetter, ...incorrectLetters].sort(() => 0.5 - Math.random());
      setMissingLetterOptions(mixedLetters);
    }

    if (exerciseType === 'memory-cards') {
      const selectedWords = [...words].sort(() => 0.5 - Math.random()).slice(0, Math.min(6, words.length));
      const cardsList: MemoryCard[] = [];
      selectedWords.forEach((item) => {
        cardsList.push({
          uniqueId: item.id + '_word',
          id: item.id,
          type: 'word',
          content: item.word,
          isFlipped: false,
          isMatched: false,
        });
        cardsList.push({
          uniqueId: item.id + '_image',
          id: item.id,
          type: 'image',
          content: item.emoji,
          isFlipped: false,
          isMatched: false,
        });
      });
      const shuffledCards = cardsList.sort(() => 0.5 - Math.random());
      setMemoryCards(shuffledCards);
      setSelectedCards([]);
      setScore(0);
      setIncorrectAnswers(0);
    }

    if (exerciseType === 'bingo') {
      const shuffledList = [...words].sort(() => 0.5 - Math.random());
      let cellWords = shuffledList.slice(0, 9);
      while (cellWords.length < 9) {
        cellWords.push({ ...words[Math.floor(Math.random() * words.length)], id: Math.random().toString() });
      }
      const board = [...cellWords].sort(() => 0.5 - Math.random()).map((w) => ({
        id: w.id,
        word: w.word,
        emoji: w.emoji,
        isStamped: false,
      }));
      setBingoBoard(board);

      const callQueue = [...cellWords].sort(() => 0.5 - Math.random());
      setBingoWordsToCall(callQueue);
      setBingoCurrentWord(callQueue[0]);
      setScore(0);
      setIncorrectAnswers(0);

      setTimeout(() => {
        speakWord(callQueue[0].word);
      }, 700);
    }

    if (exerciseType === 'word-puzzle') {
      const currentWord = words[currentQuestionIdx];
      const wordStr = currentWord.word;
      const letterArray = wordStr.split('');
      const pLetters: PuzzleLetter[] = letterArray.map((letter, idx) => ({
        uniqueId: `${idx}_${letter}_${Math.random()}`,
        letter: letter,
        isUsed: false,
      }));

      const scrambledLetters = [...pLetters].sort(() => 0.5 - Math.random());
      setPuzzleLetters(scrambledLetters);
      setPuzzlePlacedLetters([]);
      setIsAnswerChecked(false);
      setSelectedAnswer(null);
    }

    if (exerciseType === 'vocab-race') {
      const currentWord = words[currentQuestionIdx];
      const filtered = words.filter((w) => w.id !== currentWord.id);
      const shuffledFiltered = [...filtered].sort(() => 0.5 - Math.random());
      const chosenIncorrect = shuffledFiltered.slice(0, 2);
      const combined = [currentWord, ...chosenIncorrect].sort(() => 0.5 - Math.random());
      setRaceOptions(combined);

      setTimeout(() => {
        speakWord(currentWord.word);
      }, 550);
    }
  };

  // Trigger setup everytime indices or exercise types change
  useEffect(() => {
    if (gameState === 'playing') {
      setupQuestion();
    }
  }, [currentQuestionIdx, exerciseType, gameState]);

  // Vocab Race timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing' && exerciseType === 'vocab-race' && raceActive) {
      timer = setInterval(() => {
        setRaceTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setRaceActive(false);
            setGameState('completed'); // race ends on timeout
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [gameState, exerciseType, raceActive]);

  const selectAnswerHandler = (ansId: string) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(ansId);
  };

  const checkAnswer = () => {
    if (selectedAnswer === null || isAnswerChecked) return;

    const currentWord = words[currentQuestionIdx];
    const correct = selectedAnswer === currentWord.id;

    setIsCorrect(correct);
    setIsAnswerChecked(true);
    playChime(correct);

    if (correct) {
      setScore((prev) => prev + 1);
    } else {
      setIncorrectAnswers((prev) => prev + 1);
    }
  };

  const checkMissingLetter = (letter: string) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(letter);

    const correct = letter === missingLetterCorrect;
    setIsCorrect(correct);
    setIsAnswerChecked(true);
    playChime(correct);

    if (correct) {
      setScore((prev) => prev + 1);
    } else {
      setIncorrectAnswers((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < words.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      setGameState('completed');
    }
  };

  // Match items logic
  const matchItems = (wordId: string, emojiId: string) => {
    if (wordId === emojiId) {
      setMatches((prev) => ({ ...prev, [wordId]: emojiId }));
      setFeedbackMatchState('success');
      speakWord(words.find((w) => w.id === wordId)?.word || '');
      // Clear selections
      setSelectedWordId(null);
      setSelectedEmojiId(null);

      // Score + 1 for each match
      setScore((prev) => prev + 1);

      // Check if all matched
      const totalPairs = words.length;
      if (Object.keys(matches).length + 1 === totalPairs) {
        setTimeout(() => {
          setGameState('completed');
        }, 1500);
      }
    } else {
      setFeedbackMatchState('alert');
      setIncorrectAnswers((prev) => prev + 1);
      setTimeout(() => {
        setSelectedWordId(null);
        setSelectedEmojiId(null);
        setFeedbackMatchState('none');
      }, 1000);
    }
  };

  const handleWordSelect = (wordId: string) => {
    if (matches[wordId]) return; // Already paired
    setSelectedWordId(wordId);
    if (selectedEmojiId) {
      matchItems(wordId, selectedEmojiId);
    }
  };

  const handleEmojiSelect = (emojiId: string) => {
    // Check if emoji is already matched
    if (Object.values(matches).includes(emojiId)) return;
    setSelectedEmojiId(emojiId);
    if (selectedWordId) {
      matchItems(selectedWordId, emojiId);
    }
  };

  // Memory card click logic
  const handleMemoryCardClick = (uniqueId: string) => {
    if (selectedCards.length >= 2) return;
    
    // Find the card
    const cardIdx = memoryCards.findIndex((c) => c.uniqueId === uniqueId);
    if (cardIdx === -1 || memoryCards[cardIdx].isFlipped || memoryCards[cardIdx].isMatched) return;

    // Flip the clicked card
    const updatedCards = [...memoryCards];
    updatedCards[cardIdx].isFlipped = true;
    setMemoryCards(updatedCards);

    // Speak word of clicked card
    const clickedCard = updatedCards[cardIdx];
    const originalItem = words.find((w) => w.id === clickedCard.id);
    if (originalItem) {
      speakWord(originalItem.word);
    }

    const currentSelected = [...selectedCards, uniqueId];
    setSelectedCards(currentSelected);

    if (currentSelected.length === 2) {
      const firstCard = memoryCards.find((c) => c.uniqueId === currentSelected[0]);
      const secondCard = clickedCard;

      if (firstCard && firstCard.id === secondCard.id) {
        // MATCHED!
        setTimeout(() => {
          setMemoryCards((prevCards) =>
            prevCards.map((c) =>
              c.id === secondCard.id ? { ...c, isMatched: true, isFlipped: true } : c
            )
          );
          setSelectedCards([]);
          setScore((prev) => {
            const nextScore = prev + 1;
            const totalPairs = Math.min(6, words.length);
            if (nextScore === totalPairs) {
              setGameState('completed');
            }
            return nextScore;
          });
          playChime(true);
        }, 500);
      } else {
        // MISMATCH!
        setTimeout(() => {
          setMemoryCards((prevCards) =>
            prevCards.map((c) =>
              c.uniqueId === currentSelected[0] || c.uniqueId === secondCard.uniqueId
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setSelectedCards([]);
          setIncorrectAnswers((prev) => prev + 1);
        }, 1000);
      }
    }
  };

  // Bingo win verification logic
  const checkBingoWin = (board: BingoCell[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (const line of lines) {
      if (board[line[0]].isStamped && board[line[1]].isStamped && board[line[2]].isStamped) {
        return true;
      }
    }
    return false;
  };

  // Bingo cell tapping handler
  const handleBingoCellClick = (cellId: string) => {
    if (!bingoCurrentWord) return;

    if (cellId === bingoCurrentWord.id) {
      const cellIdx = bingoBoard.findIndex((c) => c.id === cellId);
      if (cellIdx !== -1 && !bingoBoard[cellIdx].isStamped) {
        const nextBoard = [...bingoBoard];
        nextBoard[cellIdx].isStamped = true;
        setBingoBoard(nextBoard);

        playChime(true);
        setScore((prev) => prev + 1);

        const isWin = checkBingoWin(nextBoard);
        
        const remainingWords = bingoWordsToCall.filter(
          (w) => !nextBoard.find((cell) => cell.id === w.id)?.isStamped
        );

        if (isWin || remainingWords.length === 0) {
          setTimeout(() => {
            setGameState('completed');
          }, 1200);
        } else {
          const nextWord = remainingWords[Math.floor(Math.random() * remainingWords.length)];
          setBingoCurrentWord(nextWord);
          setTimeout(() => {
            speakWord(nextWord.word);
          }, 800);
        }
      }
    } else {
      setIncorrectAnswers((prev) => prev + 1);
      playChime(false);
    }
  };

  // Spelling Puzzle letter tap handler
  const handlePuzzleLetterClick = (letterObj: PuzzleLetter) => {
    if (isAnswerChecked) return;
    
    setPuzzleLetters((prev) =>
      prev.map((l) => (l.uniqueId === letterObj.uniqueId ? { ...l, isUsed: true } : l))
    );
    
    const nextPlaced = [...puzzlePlacedLetters, letterObj.letter];
    setPuzzlePlacedLetters(nextPlaced);

    speakWord(letterObj.letter);

    const currentWord = words[currentQuestionIdx];
    if (nextPlaced.length === currentWord.word.length) {
      const assembledWord = nextPlaced.join('');
      const isWordCorrect = assembledWord.toLowerCase() === currentWord.word.toLowerCase();

      setIsCorrect(isWordCorrect);
      setIsAnswerChecked(true);
      playChime(isWordCorrect);

      if (isWordCorrect) {
        setScore((prev) => prev + 1);
      } else {
        setIncorrectAnswers((prev) => prev + 1);
      }
    }
  };

  // Puzzle reset handler
  const handleResetPuzzle = () => {
    if (isAnswerChecked) return;
    setPuzzleLetters((prev) => prev.map((l) => ({ ...l, isUsed: false })));
    setPuzzlePlacedLetters([]);
  };

  // Race Choice click handler
  const handleRaceChoiceClick = (selectedId: string) => {
    if (!raceActive) return;

    const currentWord = words[currentQuestionIdx];
    const correct = selectedId === currentWord.id;

    if (correct) {
      setRaceScore((prev) => {
        const nextScore = prev + 1;
        if (nextScore >= 5) {
          setRaceActive(false);
          setScore(5); // Star scale bonus
          setTimeout(() => {
            setGameState('completed');
          }, 1000);
        }
        return nextScore;
      });
      playChime(true);
    } else {
      setIncorrectAnswers((prev) => prev + 1);
      playChime(false);
      setRaceTimeRemaining((prev) => Math.max(1, prev - 2)); // Speed reduction penalty
    }

    if (raceScore < 4) {
      const nextIdx = (currentQuestionIdx + 1) % words.length;
      setCurrentQuestionIdx(nextIdx);
    }
  };

  // Finish game
  const handleGameFinish = () => {
    // Stars are earned based on correctness
    let starsGained = 1;
    const finalScore = score;
    
    let totalPossible = words.length;
    if (exerciseType === 'memory-cards') {
      totalPossible = Math.min(6, words.length);
    } else if (exerciseType === 'bingo') {
      totalPossible = 9;
    } else if (exerciseType === 'vocab-race') {
      totalPossible = 5;
    } else if (exerciseType === 'match-word') {
      totalPossible = words.length;
    }

    if (finalScore === totalPossible) {
      starsGained = 3;
    } else if (finalScore >= totalPossible * 0.6) {
      starsGained = 2;
    }

    onFinishPractice(starsGained, score, incorrectAnswers);
  };

  // Render Intro screen where they select the task game
  if (gameState === 'intro') {
    return (
      <div className="pb-24 pt-4 px-4 text-center">
        {/* Topic Title */}
        <div className="mb-6">
          <button
            onClick={onGoBack}
            id="btn_back_intro"
            className="mb-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Topics
          </button>
          
          <span className="text-3xl bg-amber-100 p-3 rounded-2xl shadow-inner inline-block mb-3 select-none">
            {topic.icon}
          </span>
          <h2 className="text-3xl font-display font-black text-slate-800 leading-none">
            Word Games!
          </h2>
          <p className="text-sm font-semibold text-sky-500 uppercase tracking-widest mt-1">
            Topic: {topic.name}
          </p>
        </div>

        {/* Carousel of beautiful game options */}
        <p className="text-xs font-medium text-slate-500 mb-4 px-4">
          Choose a vocabulary game to test your power! Can you collect 3 stars?
        </p>

        <div className="space-y-3.5 max-w-sm mx-auto p-1.5 mb-8">
          {/* Game 1 */}
          <button
            onClick={() => {
              setExerciseType('choose-picture');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_choose_picture"
            className="w-full bg-amber-50 border-2 border-amber-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-amber-100 group-hover:scale-110 duration-200 select-none">
              🎯
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Choose Picture</h4>
              <p className="text-xs text-amber-700 font-medium">Read the word and pick its cute cartoon!</p>
            </div>
          </button>

          {/* Game 2 */}
          <button
            onClick={() => {
              setExerciseType('listen-choose');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_listen_choose"
            className="w-full bg-sky-50 border-2 border-sky-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-sky-100 group-hover:scale-110 duration-200 select-none">
              👂
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Listen & Choose</h4>
              <p className="text-xs text-sky-700 font-medium">Listen to the voice and click correct words!</p>
            </div>
          </button>

          {/* Game 3 */}
          <button
            onClick={() => {
              setExerciseType('match-word');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
              setMatches({});
            }}
            id="btn_game_match_word"
            className="w-full bg-emerald-50 border-2 border-emerald-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-emerald-100 group-hover:scale-110 duration-200 select-none">
              🧩
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Match Pairs</h4>
              <p className="text-xs text-emerald-700 font-medium">Connect corresponding words and picture pairs!</p>
            </div>
          </button>

          {/* Game 4 */}
          <button
            onClick={() => {
              setExerciseType('missing-letters');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_missing_letters"
            className="w-full bg-rose-50 border-2 border-rose-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-rose-100 group-hover:scale-110 duration-200 select-none">
              🎈
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Letters Balloon</h4>
              <p className="text-xs text-rose-700 font-medium">Pop floating balloons to spell out words!</p>
            </div>
          </button>

          {/* Game 5 */}
          <button
            onClick={() => {
              setExerciseType('drag-and-drop');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_drag_and_drop"
            className="w-full bg-teal-50 border-2 border-teal-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-teal-100 group-hover:scale-110 duration-200 select-none">
              📦
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Drag & Drop</h4>
              <p className="text-xs text-teal-700 font-medium">Drag words to their correct pictures!</p>
            </div>
          </button>

          {/* Game 6 */}
          <button
            onClick={() => {
              setExerciseType('flashcard');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_flashcard"
            className="w-full bg-indigo-50 border-2 border-indigo-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-indigo-100 group-hover:scale-110 duration-200 select-none">
              🃏
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Flip Flashcard</h4>
              <p className="text-xs text-indigo-700 font-medium font-sans">Practice naming words and check if you are right!</p>
            </div>
          </button>

          {/* Game 7: Memory Cards */}
          <button
            onClick={() => {
              setExerciseType('memory-cards');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_memory_cards"
            className="w-full bg-pink-50 border-2 border-pink-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-pink-100 group-hover:scale-110 duration-200 select-none">
              🧠
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Memory Match</h4>
              <p className="text-xs text-pink-700 font-medium font-sans">Flip and match cards to find pairs of words and pictures!</p>
            </div>
          </button>

          {/* Game 8: Word Bingo */}
          <button
            onClick={() => {
              setExerciseType('bingo');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_bingo"
            className="w-full bg-cyan-50 border-2 border-cyan-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-cyan-100 group-hover:scale-110 duration-200 select-none">
              🎯
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Word Bingo</h4>
              <p className="text-xs text-cyan-700 font-medium font-sans">Listen to the spoken words and stamp 3-in-a-row to win!</p>
            </div>
          </button>

          {/* Game 9: Word Puzzle Scrambled Spelling */}
          <button
            onClick={() => {
              setExerciseType('word-puzzle');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
            }}
            id="btn_game_word_puzzle"
            className="w-full bg-amber-50 border-2 border-amber-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-amber-100 group-hover:scale-110 duration-200 select-none">
              🫧
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Spelling Pop</h4>
              <p className="text-xs text-amber-700 font-medium font-sans">Bubble tap scrambled letters to spell spelling words correctly!</p>
            </div>
          </button>

          {/* Game 10: Vocabulary Race */}
          <button
            onClick={() => {
              setExerciseType('vocab-race');
              setGameState('playing');
              setCurrentQuestionIdx(0);
              setScore(0);
              setIncorrectAnswers(0);
              setRaceScore(0);
              setRaceTimeRemaining(25);
              setRaceActive(true);
            }}
            id="btn_game_vocab_race"
            className="w-full bg-orange-50 border-2 border-orange-200/60 p-4 rounded-3xl hover:shadow-md active:scale-98 transition-all flex items-center gap-4 text-left group"
          >
            <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-orange-100 group-hover:scale-110 duration-200 select-none">
              🏎️
            </span>
            <div>
              <h4 className="text-base font-display font-bold text-slate-800">Vocabulary Race</h4>
              <p className="text-xs text-orange-700 font-medium font-sans">Race against time! Tap correct answers to speed up your kart!</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // Completed Game Over Screen
  if (gameState === 'completed') {
    let totalPossible = words.length;
    if (exerciseType === 'memory-cards') {
      totalPossible = Math.min(6, words.length);
    } else if (exerciseType === 'bingo') {
      totalPossible = 9;
    } else if (exerciseType === 'vocab-race') {
      totalPossible = 5;
    } else if (exerciseType === 'match-word') {
      totalPossible = words.length;
    }
    const finalStars = score === totalPossible ? 3 : score >= totalPossible * 0.6 ? 2 : 1;

    return (
      <div className="pb-24 pt-4 px-4 text-center flex flex-col items-center justify-center min-h-[75vh]">
        {/* Celebration Trophy */}
        <div className="w-40 h-40 rounded-full bg-indigo-50 border border-slate-100 flex items-center justify-center text-7xl mb-6 relative animate-bounce shadow-md">
          🏆
          <span className="absolute top-2 right-2 text-3xl animate-pulse">⭐</span>
          <span className="absolute bottom-2 left-2 text-3xl animate-pulse delay-100">⭐</span>
        </div>

        <h3 className="text-3xl font-display font-black text-indigo-700 mb-1 leading-none">
          Congratulations!
        </h3>
        <p className="text-xs font-semibold text-rose-500 uppercase tracking-widest mb-6">
          You finished the {exerciseType.replace('-', ' ')} Game!
        </p>

        {/* Dynamic Star Chime Result Panel */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xl w-full max-w-sm mb-8">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Quiz Report Card</p>
          
          {/* Sparkles stars badge */}
          <div className="flex justify-center gap-1.5 mb-4">
            <span className={`text-4xl transition-opacity duration-300 ${finalStars >= 1 ? 'opacity-100' : 'opacity-20'}`}>⭐</span>
            <span className={`text-5xl transition-opacity duration-300 ${finalStars >= 2 ? 'opacity-100 text-yellow-400 scale-110' : 'opacity-20'}`}>⭐</span>
            <span className={`text-4xl transition-opacity duration-300 ${finalStars >= 3 ? 'opacity-100' : 'opacity-20'}`}>⭐</span>
          </div>

          <div className="grid grid-cols-2 gap-4 divide-x divide-slate-100 bg-slate-50 p-3 rounded-2xl">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Correct Words</p>
              <p className="text-xl font-display font-black text-emerald-500">{score} / {totalPossible}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bonus stars</p>
              <p className="text-xl font-display font-black text-amber-500">+{finalStars} Stars</p>
            </div>
          </div>
        </div>

        {/* Claim Reward Button */}
        <button
          onClick={handleGameFinish}
          id="btn_claim_stars_practice"
          className="w-full max-w-xs py-4 px-6 font-display font-bold text-lg text-white bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 rounded-2xl shadow-lg border-b-4 border-teal-700 active:scale-95 transition-transform"
        >
          Claim My Stars! 🌟
        </button>
      </div>
    );
  }

  // Active playing scenario helpers
  const currentItem = words[currentQuestionIdx];

  return (
    <div className="pb-24 pt-2 px-4">
      {/* Top action header info */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setGameState('intro')}
          id="btn_play_quit"
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all font-display font-bold text-xs flex items-center gap-1 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Exit Game
        </button>
        {exerciseType !== 'match-word' && (
          <span className="text-xs font-display font-black text-indigo-400 bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100 shadow-sm uppercase tracking-wider select-none">
            ⭐ Score: {score}
          </span>
        )}
      </div>

      {/* Progress timeline */}
      {exerciseType !== 'match-word' && (
        <div className="mb-5">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase mb-1">
            <span>QUESTION {currentQuestionIdx + 1} OF {words.length}</span>
            <span>{Math.round(((currentQuestionIdx + 1) / words.length) * 100)}% DONE</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-indigo-300 h-full rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIdx + 1) / words.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* RENDER ACTIVE GAME SCREEN FOR FIRST GRADERS */}

      {/* 1. CHOOSE PICTURE GAME */}
      {exerciseType === 'choose-picture' && (
        <div className="space-y-6">
          {/* Task Question Board */}
          <div className="bg-white rounded-3xl p-6 border-3 border-dashed border-slate-200 shadow-md text-center">
            <p className="text-xs font-semibold text-sky-500 tracking-wide bg-sky-50 py-1.5 px-4 rounded-full inline-block mb-3 select-none">
              🎯 Can you find the correct picture?
            </p>
            
            <h3 className="text-4xl md:text-5xl font-display font-black text-slate-800 tracking-wide mb-3">
              {currentItem.word}
            </h3>

            <button
              onClick={() => speakWord(currentItem.word)}
              id="btn_choose_voice"
              className="p-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 rounded-full scale-105 hover:scale-110 active:scale-95 transition-transform"
              title="Hear Word Pronunciation"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Answer Option Cards */}
          <div className="grid grid-cols-3 gap-3.5">
            {options.map((opt) => {
              const isSelected = selectedAnswer === opt.id;
              const revealCorrect = isAnswerChecked && opt.id === currentItem.id;
              const revealIncorrect = isAnswerChecked && isSelected && !isCorrect;

              return (
                <button
                  key={opt.id}
                  onClick={() => selectAnswerHandler(opt.id)}
                  id={`btn_opt_${opt.id}`}
                  className={`aspect-square rounded-3xl border-3 bg-white p-4 flex flex-col items-center justify-center transition-all duration-300 absolute-scale-active ${
                    isSelected ? 'border-indigo-400 bg-indigo-50/50 scale-105' : 'border-slate-200 hover:border-slate-300'
                  } ${
                    revealCorrect ? 'bg-emerald-100/70 border-emerald-400 scale-105 ring-2 ring-emerald-300' : ''
                  } ${
                    revealIncorrect ? 'bg-rose-100/70 border-rose-400 scale-105 ring-2 ring-rose-300' : ''
                  }`}
                  disabled={isAnswerChecked}
                >
                  <span className="text-6xl select-none leading-none mb-1.5">{opt.emoji}</span>
                  {isAnswerChecked && opt.id === currentItem.id && (
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">✓ Success</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. LISTEN AND CHOOSE GAME */}
      {exerciseType === 'listen-choose' && (
        <div className="space-y-6">
          {/* Voice Prompt Container */}
          <div className="bg-white rounded-3xl p-6 border-3 border-dashed border-slate-200 shadow-md text-center">
            <span className="text-5xl animate-bounce inline-block mb-3 select-none">👂🔊</span>
            <p className="text-xs font-semibold text-teal-600 tracking-wide uppercase block mb-4">
              Tap to listen and pick the matching word!
            </p>

            <button
              onClick={() => speakWord(currentItem.word)}
              id="btn_listen_voice_repeat"
              className="py-4 px-8 rounded-full bg-gradient-to-r from-sky-400 to-sky-500 font-display font-medium text-base text-white shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 border-b-4 border-sky-600 mx-auto"
            >
              <Volume2 className="w-6 h-6 animate-pulse" /> Listen (Nghe lại)
            </button>
          </div>

          {/* Answer written options */}
          <div className="space-y-3.5 max-w-sm mx-auto">
            {options.map((opt) => {
              const isSelected = selectedAnswer === opt.id;
              const revealCorrect = isAnswerChecked && opt.id === currentItem.id;
              const revealIncorrect = isAnswerChecked && isSelected && !isCorrect;

              return (
                <button
                  key={opt.id}
                  onClick={() => selectAnswerHandler(opt.id)}
                  id={`btn_listen_opt_${opt.id}`}
                  className={`w-full py-4 px-6 text-left rounded-2xl border-3 bg-white font-display font-black text-xl transition-all duration-200 flex items-center justify-between ${
                    isSelected ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'
                  } ${
                    revealCorrect ? 'bg-emerald-50 border-emerald-400 text-emerald-700' : ''
                  } ${
                    revealIncorrect ? 'bg-rose-50 border-rose-400 text-rose-700' : ''
                  }`}
                  disabled={isAnswerChecked}
                >
                  <span className="tracking-wide">{opt.word}</span>
                  {revealCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  {revealIncorrect && <AlertCircle className="w-5 h-5 text-rose-500" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. MATCHING GAME */}
      {exerciseType === 'match-word' && (
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
            <span className="text-2xl mb-1 block select-none">🧩 Pairs Puzzle</span>
            <p className="text-xs text-slate-500 font-medium">
              Tap a written English word on the left, then tap its partner icon on the right!
            </p>
          </div>

          {/* Split lists: Left is word names, Right is random emojis */}
          <div className="grid grid-cols-2 gap-4">
            {/* Words list */}
            <div className="space-y-3">
              {[...words].map((vocab) => {
                const isMatched = !!matches[vocab.id];
                const isSelected = selectedWordId === vocab.id;

                return (
                  <button
                    key={vocab.id}
                    onClick={() => handleWordSelect(vocab.id)}
                    id={`btn_match_word_${vocab.id}`}
                    className={`w-full py-3.5 px-4 text-center rounded-2xl border-2 font-display font-medium text-sm shadow-sm transition-all duration-200 ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-700 scale-95 opacity-55 cursor-not-allowed'
                        : isSelected
                        ? 'bg-indigo-100 border-indigo-400 text-indigo-700 scale-102 ring-2 ring-indigo-300 font-bold'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                    }`}
                    disabled={isMatched}
                  >
                    {vocab.word} {isMatched && '✓'}
                  </button>
                );
              })}
            </div>

            {/* Emojis list - Let's sort alphabetically or reverser to prevent side-by-side matching */}
            <div className="space-y-3">
              {[...words]
                .sort((a, b) => b.word.localeCompare(a.word))
                .map((vocab) => {
                  const isMatched = Object.values(matches).includes(vocab.id);
                  const isSelected = selectedEmojiId === vocab.id;

                  return (
                    <button
                      key={vocab.id}
                      onClick={() => handleEmojiSelect(vocab.id)}
                      id={`btn_match_emoji_${vocab.id}`}
                      className={`w-full py-3 px-4 text-center rounded-2xl border-2 shadow-sm transition-all duration-200 flex items-center justify-center ${
                        isMatched
                          ? 'bg-emerald-100 border-emerald-300 scale-95 opacity-55 cursor-not-allowed'
                          : isSelected
                          ? 'bg-indigo-100 border-indigo-400 text-indigo-700 scale-102 ring-2 ring-indigo-300'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                      disabled={isMatched}
                    >
                      <span className="text-3xl select-none leading-none">{vocab.emoji}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Matching game helper */}
          <div className="text-center mt-3">
            <span className="text-xs text-slate-400 uppercase font-black tracking-wider">
              SUCCESS PAIRS: {Object.keys(matches).length} / {words.length}
            </span>
          </div>
        </div>
      )}

      {/* 4. MISSING LETTERS / SPELLING BALLOON GAME */}
      {exerciseType === 'missing-letters' && (
        <div className="space-y-6">
          {/* Spelling Board */}
          <div className="bg-white rounded-3xl p-6 border-3 border-dashed border-slate-200 shadow-md text-center">
            <p className="text-xs font-semibold text-rose-500 tracking-wide uppercase mb-3 block select-none">
              🎈 Pop the correct letter to spell the word!
            </p>

            {/* Huge image */}
            <span className="text-8x text-center leading-none text-8xl inline-block mb-3 select-none">
              {currentItem.emoji}
            </span>

            {/* Word representation with a gap (e.g. D _ G) */}
            <div className="flex justify-center items-center gap-2 mb-4 font-display font-black text-4xl tracking-wider text-slate-800">
              {currentItem.word.split('').map((char, index) => {
                if (index === missingLetterIndex) {
                  return (
                    <span
                      key={index}
                      className={`inline-block w-12 h-14 border-b-4 border-dashed border-indigo-500 text-center rounded-lg ${
                        isAnswerChecked
                          ? isCorrect
                            ? 'text-emerald-500'
                            : 'text-rose-500'
                          : 'text-indigo-400 animate-pulse bg-indigo-50/50'
                      }`}
                    >
                      {isAnswerChecked ? missingLetterCorrect : '?'}
                    </span>
                  );
                }
                return (
                  <span key={index} className="inline-block w-8 text-center text-slate-800">
                    {char}
                  </span>
                );
              })}
            </div>

            <button
              onClick={() => speakWord(currentItem.word)}
              id="btn_spell_sound"
              className="p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-500 rounded-full scale-100 hover:scale-105 active:scale-95 transition-transform inline-block"
              title="Hear spelling"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Balloon shaped choices */}
          <div className="grid grid-cols-4 gap-3.5 max-w-sm mx-auto">
            {missingLetterOptions.map((letter) => {
              const isSelected = selectedAnswer === letter;
              const isLetterCorrect = letter === missingLetterCorrect;

              return (
                <button
                  key={letter}
                  onClick={() => checkMissingLetter(letter)}
                  id={`btn_letter_${letter}`}
                  className={`aspect-square rounded-full border-3 text-2xl font-display font-black uppercase flex items-center justify-center transition-all bg-gradient-to-b bubbly-button relative ${
                    isAnswerChecked
                      ? isLetterCorrect
                        ? 'from-emerald-400 to-emerald-500 border-emerald-600 text-white scale-105 shadow-inner'
                        : isSelected
                        ? 'from-rose-400 to-rose-500 border-rose-600 text-white scale-95 opacity-70'
                        : 'from-slate-100 to-slate-200 border-slate-300 text-slate-400 opacity-30'
                      : 'from-amber-200 to-yellow-300 border-yellow-400 text-amber-900 active:scale-95 hover:scale-110 shadow-md'
                  }`}
                  disabled={isAnswerChecked}
                >
                  {letter}
                  {/* Mini physical balloon details */}
                  <span className="absolute bottom-1 w-1.5 h-1.5 bg-white/40 rounded-full left-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. DRAG AND DROP GAME */}
      {exerciseType === 'drag-and-drop' && (
        <div className="space-y-6">
          <div className="bg-sky-50 rounded-2xl p-4 border border-sky-100 text-center">
            <span className="text-2xl mb-1 block select-none">📦 Feed the Picture</span>
            <p className="text-xs text-slate-500 font-medium">
              Drag the correct word block into the chest under the picture, or just tap it!
            </p>
          </div>

          {/* Drop Target Board */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (isAnswerChecked) return;
              const optId = e.dataTransfer.getData("text/plain");
              if (optId) setSelectedAnswer(optId);
            }}
            id="drag_drop_target_zone"
            className={`bg-white rounded-[36px] p-6 border-3 border-dashed text-center transition-all ${
              isDragOver ? 'border-sky-400 bg-sky-50/50 scale-102 font-bold shadow-md' : 'border-slate-200'
            } ${
              isAnswerChecked && isCorrect ? 'border-emerald-400 bg-emerald-50/20' : ''
            } ${
              isAnswerChecked && !isCorrect ? 'border-rose-300 bg-rose-50/20' : ''
            }`}
          >
            {/* Target Word illustration */}
            <span className="text-9xl text-center leading-none inline-block mb-4 select-none drop-shadow-sm animate-wiggle">
              {currentItem.emoji}
            </span>

            {/* Target Slot Box */}
            <div className="max-w-xs mx-auto">
              <p className="text-[10px] uppercase font-black tracking-wider text-slate-400 mb-2">Target Slot (Hộp đáp án)</p>
              <div
                onClick={() => {
                  if (!isAnswerChecked) setSelectedAnswer(null);
                }}
                id="drag_target_slot"
                className={`h-16 rounded-2xl flex items-center justify-center transition-all border-2 text-md font-display font-black uppercase ${
                  selectedAnswer
                    ? isAnswerChecked
                      ? isCorrect
                        ? 'bg-emerald-500 border-emerald-600 text-white shadow-inner'
                        : 'bg-rose-500 border-rose-600 text-white shadow-inner'
                      : 'bg-sky-100 border-sky-300 text-sky-800'
                    : 'border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:bg-slate-100 cursor-pointer'
                }`}
              >
                {selectedAnswer ? (
                  <div className="flex items-center gap-2">
                    <span>{words.find((w) => w.id === selectedAnswer)?.word}</span>
                    {!isAnswerChecked && <span className="text-[9px] lowercase opacity-50 px-2.5 py-1 rounded-full bg-black/5 font-sans">tap to remove</span>}
                  </div>
                ) : (
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">🎁 Drag Word Here or Tap Option</span>
                )}
              </div>
            </div>
          </div>

          {/* Draggable Source Option Labels */}
          <div className="space-y-3 mx-auto">
            <p className="text-center text-[10px] tracking-widest font-black uppercase text-slate-400">Word Tokens (Các khối từ)</p>
            <div className="grid grid-cols-3 gap-3">
              {options.map((opt) => {
                const isWordPlaced = selectedAnswer === opt.id;
                
                return (
                  <div
                    key={opt.id}
                    draggable={!isAnswerChecked}
                    onDragStart={(e) => {
                      if (!isAnswerChecked) {
                        e.dataTransfer.setData("text/plain", opt.id);
                        setSelectedAnswer(opt.id);
                      }
                    }}
                    onClick={() => {
                      if (!isAnswerChecked) {
                        speakWord(opt.word);
                        setSelectedAnswer(opt.id);
                      }
                    }}
                    id={`drag_word_token_${opt.id}`}
                    className={`py-4 px-2 rounded-2xl border-2 text-center font-display font-black text-xs md:text-sm uppercase transition-all shadow-xs cursor-grab active:cursor-grabbing hover:scale-102 text-slate-800 ${
                      isWordPlaced
                        ? 'bg-slate-100 border-slate-200 text-slate-300 pointer-events-none border-dashed'
                        : 'bg-amber-100 border-amber-300 hover:bg-amber-200 border-b-4 hover:scale-105 active:scale-95'
                    }`}
                  >
                    {opt.word}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. FLASHCARDS REVIEW */}
      {exerciseType === 'flashcard' && (
        <div className="space-y-6">
          <p className="text-center text-xs text-slate-400 font-bold uppercase tracking-wider">
            Tap the card to flip and check pronunciation!
          </p>

          {/* Flashcard Card Body */}
          <div
            onClick={() => {
              setIsFlipped(!isFlipped);
              if (!isFlipped) speakWord(currentItem.word);
            }}
            id="btn_flashcard_click_flip"
            className="perspective-300 min-h-[50vh] w-full max-w-xs mx-auto text-center cursor-pointer select-none"
          >
            <div
              className={`w-full h-80 rounded-[36px] bg-white border-4 border-slate-100 p-6 flex flex-col items-center justify-center shadow-xl transition-transform duration-500 transform-style-preserve-3d relative bubbly-button ${
                isFlipped ? 'rotate-y-180 bg-gradient-to-br from-indigo-50 to-sky-50' : 'bg-white'
              }`}
            >
              {!isFlipped ? (
                /* Card Front: Emojis */
                <div className="backface-hidden flex flex-col items-center">
                  <span className="text-9xl mb-4 select-none animate-bounce delay-75">{currentItem.emoji}</span>
                  <div className="bg-amber-100 text-amber-800 text-[10.5px] px-3.5 py-1.5 rounded-full font-display font-medium tracking-wide">
                    Tap to Flip (Nhấn lật hình)
                  </div>
                </div>
              ) : (
                /* Card Back: Word & Translation */
                <div className="backface-hidden rotate-y-180 flex flex-col items-center transform">
                  <h4 className="text-4xl font-display font-black text-slate-800 tracking-wide mb-1 leading-none uppercase">
                    {currentItem.word}
                  </h4>
                  <p className="text-base text-teal-600 font-display font-semibold px-4 py-1 rounded-full bg-teal-50 border border-teal-100 mb-6 mt-1 text-center">
                    {currentItem.vietnamese}
                  </p>
                  
                  {/* Pronunciation audio repeat */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord(currentItem.word);
                    }}
                    id="btn_flashcard_v2"
                    className="p-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full shadow-md hover:scale-105 active:scale-95 transition-transform mb-4"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>

                  <p className="text-xs text-slate-400 italic font-medium px-4 mt-1 leading-relaxed">
                    "{currentItem.sentence}"
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Flashcard User Evaluation options */}
          <div className="flex gap-3 justify-center max-w-xs mx-auto">
            <button
              onClick={() => {
                setIncorrectAnswers((prev) => prev + 1);
                handleNextQuestion();
              }}
              id="btn_flash_forgot"
              className="flex-1 py-3 px-4 rounded-xl bg-slate-100 text-slate-600 font-display font-bold text-xs hover:bg-slate-200 active:scale-95 transition-transform"
            >
              ❌ I Forgot
            </button>
            <button
              onClick={() => {
                setScore((prev) => prev + 1);
                handleNextQuestion();
              }}
              id="btn_flash_remember"
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 text-white font-display font-bold text-xs hover:bg-emerald-600 active:scale-95 transition-transform shadow-md"
            >
              ✓ I Remember!
            </button>
          </div>
        </div>
      )}

      {/* 7. MEMORY MATCH */}
      {exerciseType === 'memory-cards' && (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-xs text-pink-500 font-bold uppercase tracking-wider block mb-1">
              🧠 Memory Match Game
            </p>
            <h3 className="text-lg font-display font-black text-slate-800">
              Flip and Match the Pairs!
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Matched: {score} / {Math.min(6, words.length)} pairs
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-md mx-auto">
            {memoryCards.map((card) => {
              const isSelected = selectedCards.includes(card.uniqueId);
              const showContent = card.isFlipped || card.isMatched || isSelected;

              return (
                <button
                  key={card.uniqueId}
                  onClick={() => handleMemoryCardClick(card.uniqueId)}
                  disabled={card.isMatched}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-2.5 transition-all duration-300 outline-none border-2 select-none relative h-24 ${
                    card.isMatched
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 scale-95 opacity-80'
                      : showContent
                      ? 'bg-white border-pink-400'
                      : 'bg-gradient-to-br from-pink-300 to-pink-400 border-pink-500 text-white shadow-md hover:scale-103 active:scale-97'
                  }`}
                >
                  {showContent ? (
                    card.type === 'word' ? (
                      <span className="text-[10px] font-display font-bold uppercase tracking-tight text-slate-700 leading-tight text-center break-all whitespace-pre-wrap">
                        {card.content}
                      </span>
                    ) : (
                      <span className="text-4xl select-none leading-none">{card.content}</span>
                    )
                  ) : (
                    <span className="text-2xl font-bold font-mono">?</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick instructions for child */}
          <div className="bg-pink-50/50 rounded-2xl p-4 border border-pink-100 text-center max-w-xs mx-auto">
            <p className="text-xs text-pink-800 font-bold">
              Tip: Match the word with the correct picture card!
            </p>
          </div>
        </div>
      )}

      {/* 8. WORD BINGO */}
      {exerciseType === 'bingo' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-5 border border-cyan-100 shadow-md text-center max-w-sm mx-auto">
            <p className="text-xs text-cyan-600 font-extrabold uppercase tracking-widest block mb-1">
              🔊 Hear and Find
            </p>
            
            {bingoCurrentWord ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => speakWord(bingoCurrentWord.word)}
                    className="p-4 bg-cyan-500 hover:bg-cyan-600 active:scale-95 duration-150 text-white rounded-full shadow-lg text-lg animate-pulse"
                  >
                    <Volume2 className="w-8 h-8" />
                  </button>
                </div>
                <h4 className="text-2xl font-display font-black text-slate-800 uppercase tracking-wide">
                  Find the correct picture!
                </h4>
                <p className="text-xs text-slate-500">
                  Tap the sound button to hear it again!
                </p>
              </div>
            ) : (
              <span className="text-slate-400 text-xs">Preparing...</span>
            )}
          </div>

          {/* 3x3 Bingo grid */}
          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto p-1 bg-slate-50 border border-slate-100 rounded-3xl animate-bounce-short">
            {bingoBoard.map((cell) => {
              return (
                <button
                  key={cell.id}
                  onClick={() => handleBingoCellClick(cell.id)}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-2 border-2 transition-all select-none relative duration-200 ${
                    cell.isStamped
                      ? 'bg-amber-100 border-amber-400 scale-95 shadow-inner'
                      : 'bg-white border-slate-200 hover:border-cyan-300 hover:bg-cyan-50 active:scale-95'
                  }`}
                >
                  {cell.isStamped && (
                    <span className="absolute top-1.5 right-1.5 text-base select-none animate-ping">
                      ⭐
                    </span>
                  )}
                  {cell.isStamped && (
                    <span className="absolute top-1 right-1 text-base select-none">
                      ⭐
                    </span>
                  )}
                  <span className="text-4xl leading-none mb-1 select-none">{cell.emoji}</span>
                  <span className="text-[9px] font-sans font-bold text-slate-400 uppercase">
                    {cell.isStamped ? cell.word : '???'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-center p-2">
            <p className="text-xs font-bold text-cyan-800 bg-cyan-100/50 inline-block px-4 py-2 rounded-full">
              Stamp correct tiles to get Bingo! 🎯
            </p>
          </div>
        </div>
      )}

      {/* 9. WORD PUZZLE SCRAMBLED */}
      {exerciseType === 'word-puzzle' && (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-xs text-amber-500 font-bold uppercase tracking-wider block mb-1">
              🫧 Bubble Spelling Pop
            </p>
            <h3 className="text-lg font-display font-black text-slate-800">
              Spell out the Word!
            </h3>
          </div>

          {/* Visual card */}
          <div className="bg-white rounded-3xl px-6 py-8 border-2 border-slate-100 shadow-md text-center max-w-sm mx-auto relative animate-float">
            <span className="text-8xl select-none leading-none mb-6 inline-block">
              {currentItem.emoji}
            </span>

            {/* Answer Slots Display */}
            <div className="flex justify-center gap-1.5 mb-6">
              {currentItem.word.split('').map((char, index) => {
                const placedChar = puzzlePlacedLetters[index];
                
                return (
                  <div
                    key={index}
                    className={`w-10 h-12 rounded-xl flex items-center justify-center font-display font-black text-2xl uppercase transition-all border-2 ${
                      isAnswerChecked
                        ? isCorrect
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                          : 'bg-rose-100 border-rose-400 text-rose-800'
                        : placedChar
                        ? 'bg-indigo-55 border-indigo-300 text-indigo-700 font-black'
                        : 'bg-slate-50 border-dashed border-slate-200 text-transparent'
                    }`}
                  >
                    {placedChar || ''}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => speakWord(currentItem.word)}
                className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-full scale-100 hover:scale-105 active:scale-95 transition-transform"
                title="Hear Word Pronunciation"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              {!isAnswerChecked && puzzlePlacedLetters.length > 0 && (
                <button
                  onClick={handleResetPuzzle}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-2xl text-xs font-bold transition-transform active:scale-95"
                >
                  Reset ↺
                </button>
              )}
            </div>
          </div>

          {/* Letter Bubbles Grid */}
          {!isAnswerChecked && (
            <div className="space-y-2 max-w-sm mx-auto">
              <p className="text-center text-[10px] tracking-widest font-black uppercase text-slate-400">
                Tap the bubbles order:
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {puzzleLetters.map((l) => {
                  return (
                    <button
                      key={l.uniqueId}
                      onClick={() => handlePuzzleLetterClick(l)}
                      disabled={l.isUsed}
                      className={`min-w-[48px] h-12 rounded-full flex items-center justify-center text-xl font-display font-black uppercase transition-all shadow-md active:scale-95 scale-100 border-b-4 ${
                        l.isUsed
                          ? 'bg-slate-100 text-slate-200 border-slate-200 opacity-30 cursor-not-allowed border-b-0'
                          : 'bg-gradient-to-br from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-amber-950 border-amber-600'
                      }`}
                    >
                      {l.letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 10. VOCAB RACE */}
      {exerciseType === 'vocab-race' && (
        <div className="space-y-6">
          {/* Race Track Header bar */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-xl relative overflow-hidden border-2 border-slate-700">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_50%,rgba(255,255,255,0.05)_50%)] bg-[length:20px_100%] opacity-20 animate-pulse"></div>

            <div className="flex justify-between items-center mb-3 relative z-10">
              <div className="bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black tracking-widest flex items-center gap-1 uppercase">
                ⏱️ TIME: {raceTimeRemaining}s
              </div>
              <div className="bg-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-black tracking-widest flex items-center gap-1 uppercase">
                🏁 GOAL: {raceScore} / 5
              </div>
            </div>

            {/* Racing Track Road with Kart */}
            <div className="relative h-14 bg-slate-800 rounded-2xl flex items-center px-4 border-y-2 border-dashed border-slate-700 overflow-hidden mb-1">
              <div className="absolute right-3 text-3xl z-10">🏁</div>
              <div className="absolute top-1/2 left-0 right-0 h-0.5 border-t border-dashed border-slate-500 -translate-y-1/2 opacity-30"></div>
              
              <div
                className="absolute transition-all duration-300 ease-out text-4xl select-none"
                style={{ left: `${(raceScore / 5) * 75 + 5}%` }}
              >
                🏎️
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border-2 border-slate-100 shadow-md text-center max-w-sm mx-auto">
            <span className="text-xs font-semibold text-orange-500 tracking-widest uppercase block mb-1">
              Swift Race Challenge!
            </span>
            <div className="flex items-center justify-center gap-2 mb-2">
              <h2 className="text-3xl font-display font-black text-slate-800 uppercase tracking-wide">
                {words[currentQuestionIdx]?.word}
              </h2>
              <button
                onClick={() => speakWord(words[currentQuestionIdx]?.word || '')}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full transition-transform active:scale-95 animate-pulse"
              >
                <Volume2 className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Tap the picture that matches the word to keep racing!
            </p>
          </div>

          {/* Racer Answers */}
          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
            {raceOptions.map((opt) => {
              return (
                <button
                  key={opt.id}
                  onClick={() => handleRaceChoiceClick(opt.id)}
                  className="bg-white rounded-2xl p-3 border-2 border-slate-200 hover:border-orange-300 hover:bg-orange-50 active:scale-95 transition-all text-center group"
                >
                  <span className="text-5xl leading-none mb-1 select-none block group-hover:scale-110 duration-200">
                    {opt.emoji}
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase text-slate-450 block tracking-tight">
                    {opt.vietnamese}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FOOTER ACTIONS AND FEEDBACK BOX */}
      {exerciseType !== 'match-word' && exerciseType !== 'flashcard' && exerciseType !== 'memory-cards' && exerciseType !== 'bingo' && exerciseType !== 'vocab-race' && (
        <div className="mt-8 max-w-sm mx-auto">
          {/* Answer Check Result Popup */}
          {isAnswerChecked && (
            <div
              className={`p-4 rounded-2xl mb-4 text-center border-2 animate-fade-in ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span className="text-2xl">{isCorrect ? '🎉' : '💡'}</span>
                <span className="font-display font-black text-lg">
                  {isCorrect ? 'Excellent Job! ' : 'Good Try! '}
                </span>
              </div>
              <p className="text-xs font-semibold">
                {isCorrect
                  ? `Correct! "${currentItem.word}" is right!`
                  : `Incorrect. The correct answer was "${currentItem.word}"!`}
              </p>
            </div>
          )}

          {/* Validation confirmation buttons */}
          {!isAnswerChecked ? (
            <button
              onClick={checkAnswer}
              id="btn_check_answer"
              disabled={selectedAnswer === null}
              className={`w-full py-4 rounded-2xl font-display font-bold text-[15px] transition-all border-b-4 ${
                selectedAnswer === null
                  ? 'bg-slate-100 hover:bg-slate-100 text-slate-400 border-slate-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white border-indigo-800 shadow-md active:scale-98'
              }`}
            >
              Check Answer (Kiểm tra)
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              id="btn_next_question"
              className="w-full py-4 rounded-2xl font-display font-bold text-[15px] text-white bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 border-emerald-700 shadow-md active:scale-98 transition-transform border-b-4 flex items-center justify-center gap-2"
            >
              {currentQuestionIdx === words.length - 1 ? 'See Results! ' : 'Next Question '} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
