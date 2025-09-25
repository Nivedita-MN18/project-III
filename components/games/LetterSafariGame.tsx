import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Volume2 } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';

interface LetterSafariGameProps {
  onComplete: () => void;
}

interface Question {
  type: 'letter-recognition' | 'letter-sound';
  prompt: string;
  target: string;
  options: string[];
  correct: string;
  emoji?: string;
  level: number;
}

export default function LetterSafariGame({ onComplete }: LetterSafariGameProps) {
  const { speak } = useSpeech();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(0);
  
  const scaleAnim = new Animated.Value(1);
  const fadeAnim = new Animated.Value(1);

  // Level 0: Confusable Letters (Priority for dyslexia screening)
  const level0Questions: Question[] = [
    {
      type: 'letter-recognition',
      prompt: 'Find B',
      target: 'B',
      options: ['B', 'D', 'P'],
      correct: 'B',
      emoji: '🏀',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find D',
      target: 'D',
      options: ['D', 'B', 'P'],
      correct: 'D',
      emoji: '🐶',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find P',
      target: 'P',
      options: ['P', 'Q', 'B'],
      correct: 'P',
      emoji: '✏️',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find Q',
      target: 'Q',
      options: ['Q', 'P', 'D'],
      correct: 'Q',
      emoji: '👑',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find M',
      target: 'M',
      options: ['M', 'N', 'W'],
      correct: 'M',
      emoji: '🌙',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find N',
      target: 'N',
      options: ['N', 'M', 'U'],
      correct: 'N',
      emoji: '🪺',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find U',
      target: 'U',
      options: ['U', 'N', 'W'],
      correct: 'U',
      emoji: '☂️',
      level: 0
    },
    {
      type: 'letter-recognition',
      prompt: 'Find W',
      target: 'W',
      options: ['W', 'M', 'U'],
      correct: 'W',
      emoji: '🪟',
      level: 0
    }
  ];

  // Level 1: Full Alphabet with familiar pictures
  const level1Questions: Question[] = [
    {
      type: 'letter-recognition',
      prompt: 'Find A',
      target: 'A',
      options: ['A', 'O', 'E'],
      correct: 'A',
      emoji: '🍎',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find C',
      target: 'C',
      options: ['C', 'K', 'G'],
      correct: 'C',
      emoji: '🐱',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find E',
      target: 'E',
      options: ['E', 'A', 'O'],
      correct: 'E',
      emoji: '🥚',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find F',
      target: 'F',
      options: ['F', 'P', 'T'],
      correct: 'F',
      emoji: '🐟',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find G',
      target: 'G',
      options: ['G', 'Q', 'C'],
      correct: 'G',
      emoji: '🍇',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find H',
      target: 'H',
      options: ['H', 'K', 'N'],
      correct: 'H',
      emoji: '🎩',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find I',
      target: 'I',
      options: ['I', 'L', 'T'],
      correct: 'I',
      emoji: '🍦',
      level: 1
    },
    {
      type: 'letter-recognition',
      prompt: 'Find J',
      target: 'J',
      options: ['J', 'I', 'L'],
      correct: 'J',
      emoji: '🧃',
      level: 1
    }
  ];

  const allQuestions = currentLevel === 0 ? level0Questions : level1Questions;
  const currentQ = allQuestions[currentQuestion];

  useEffect(() => {
    startPulseAnimation();
  }, [currentQuestion]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    setShowResult(true);

    const isCorrect = answer === currentQ.correct;
    if (isCorrect) {
      setScore(score + 1);
    }

    speak(isCorrect ? 'Correct!' : 'Try again!', { pitch: isCorrect ? 1.1 : 0.9 });

    // Animate feedback
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.7,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      if (currentQuestion < allQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else if (currentLevel === 0) {
        // Move to Level 1
        setCurrentLevel(1);
        setCurrentQuestion(0);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        setGameComplete(true);
      }
    }, 1500);
  };

  const getButtonStyle = (option: string) => {
    if (!showResult) {
      return styles.optionButton;
    }

    if (option === currentQ.correct) {
      return [styles.optionButton, styles.correctButton];
    }

    if (option === selectedAnswer && option !== currentQ.correct) {
      return [styles.optionButton, styles.incorrectButton];
    }

    return [styles.optionButton, styles.disabledButton];
  };

  const getButtonTextStyle = (option: string) => {
    if (!showResult) {
      return styles.optionText;
    }

    if (option === currentQ.correct) {
      return [styles.optionText, styles.correctText];
    }

    if (option === selectedAnswer && option !== currentQ.correct) {
      return [styles.optionText, styles.incorrectText];
    }

    return [styles.optionText, styles.disabledText];
  };

  if (gameComplete) {
    const totalQuestions = level0Questions.length + level1Questions.length;
    return (
      <LinearGradient colors={['#4CAF50', '#81C784']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🦁🌟</Text>
            <Text style={styles.completionTitle}>Safari Complete!</Text>
            <Text style={styles.scoreText}>
              You scored {score} out of {totalQuestions}!
            </Text>
            <Text style={styles.completionMessage}>
              Great job recognizing letters! The jungle animals are so proud of you!
            </Text>
            
            <View style={styles.starsContainer}>
              {[...Array(3)].map((_, index) => (
                <Star
                  key={index}
                  size={30}
                  color={index < Math.ceil((score / totalQuestions) * 3) ? '#FFD93D' : '#E0E0E0'}
                  fill={index < Math.ceil((score / totalQuestions) * 3) ? '#FFD93D' : 'transparent'}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.finishButton} onPress={onComplete}>
              <Text style={styles.finishButtonText}>Continue Adventure</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#4CAF50', '#81C784']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progress}>
          Level {currentLevel} - {currentQuestion + 1} of {allQuestions.length}
        </Text>
        <View style={styles.scoreContainer}>
          <Star size={20} color="#FFD93D" fill="#FFD93D" />
          <Text style={styles.scoreDisplay}>{score}</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.questionCard}>
          <Text style={styles.jungleTitle}>🌿 Letter Safari 🌿</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {currentLevel === 0 ? 'Confusable Letters' : 'Full Alphabet'}
            </Text>
          </View>
          
          <View style={styles.animalContainer}>
            <Text style={styles.animalEmoji}>🦁</Text>
            <Text style={styles.speechBubble}>
              {currentQ.prompt} ({currentQ.emoji})
            </Text>
          </View>

          <Animated.View style={[
            styles.targetContainer,
            { transform: [{ scale: scaleAnim }] }
          ]}>
            <TouchableOpacity
              style={styles.targetButton}
              onPress={() => speak(`${currentQ.prompt}. Target: ${currentQ.target}`)}
            >
              <Volume2 size={20} color="#4A90E2" style={styles.soundIcon} />
              <Text style={styles.targetText}>{currentQ.emoji}</Text>
              <Text style={styles.targetLetter}>{currentQ.target}</Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.instructionText}>Tap the correct letter:</Text>

          <Animated.View style={[
            styles.optionsContainer,
            { opacity: fadeAnim }
          ]}>
            {currentQ.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={getButtonStyle(option)}
                onPress={() => !showResult && handleAnswer(option)}
                disabled={showResult}
              >
                <Text style={getButtonTextStyle(option)}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {showResult && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackEmoji}>
                {selectedAnswer === currentQ.correct ? '🎉' : '💪'}
              </Text>
              <Text style={styles.feedbackText}>
                {selectedAnswer === currentQ.correct 
                  ? 'Roaring success!'
                  : 'Keep exploring!'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  scoreDisplay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  jungleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
  },
  animalContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  animalEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  speechBubble: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    backgroundColor: '#F0F0F0',
    padding: 12,
    borderRadius: 16,
    maxWidth: 250,
  },
  targetContainer: {
    marginVertical: 20,
  },
  targetButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
    paddingHorizontal: 25,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#4A90E2',
    gap: 10,
  },
  soundIcon: {
    marginRight: 5,
  },
  targetText: {
    fontSize: 24,
  },
  targetLetter: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 20,
    borderWidth: 2,
    borderColor: '#E9ECEF',
    minWidth: 80,
  },
  correctButton: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  incorrectButton: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  disabledButton: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  correctText: {
    color: '#4CAF50',
  },
  incorrectText: {
    color: '#F44336',
  },
  disabledText: {
    color: '#999',
  },
  feedbackContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  feedbackEmoji: {
    fontSize: 30,
    marginBottom: 5,
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  completionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  completionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    width: '100%',
  },
  completionEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 10,
    textAlign: 'center',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  completionMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 30,
    gap: 8,
  },
  finishButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});