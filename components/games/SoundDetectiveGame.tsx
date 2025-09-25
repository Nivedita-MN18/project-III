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
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SoundDetectiveGameProps {
  onComplete: () => void;
}

interface Question {
  type: 'rhyming' | 'initial-sound' | 'sound-to-letter';
  prompt: string;
  target: string;
  options: { text: string; emoji: string; }[];
  correct: string;
  level: number;
}

export default function SoundDetectiveGame({ onComplete }: SoundDetectiveGameProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const pulseAnim = new Animated.Value(1);
  const fadeAnim = new Animated.Value(1);

  // Level 0: Rhyming & Initial Sounds
  const level0Questions: Question[] = [
    {
      type: 'rhyming',
      prompt: 'Which word rhymes with "cat"?',
      target: 'cat',
      options: [
        { text: 'hat', emoji: '🧢' },
        { text: 'dog', emoji: '🐶' },
        { text: 'sun', emoji: '☀️' },
      ],
      correct: 'hat',
      level: 0
    },
    {
      type: 'rhyming',
      prompt: 'Which word rhymes with "dog"?',
      target: 'dog',
      options: [
        { text: 'frog', emoji: '🐸' },
        { text: 'log', emoji: '🪵' },
        { text: 'sun', emoji: '☀️' },
      ],
      correct: 'log',
      level: 0
    },
    {
      type: 'rhyming',
      prompt: 'Which word rhymes with "sun"?',
      target: 'sun',
      options: [
        { text: 'moon', emoji: '🌙' },
        { text: 'run', emoji: '🏃' },
        { text: 'ball', emoji: '⚽' },
      ],
      correct: 'run',
      level: 0
    }
  ];

  // Level 1: Sound-to-Letter
  const level1Questions: Question[] = [
    {
      type: 'sound-to-letter',
      prompt: 'Which word starts with "B" sound?',
      target: 'B',
      options: [
        { text: 'ball', emoji: '🏀' },
        { text: 'cat', emoji: '🐱' },
        { text: 'dog', emoji: '🐶' },
      ],
      correct: 'ball',
      level: 1
    },
    {
      type: 'sound-to-letter',
      prompt: 'Which word starts with "D" sound?',
      target: 'D',
      options: [
        { text: 'dog', emoji: '🐶' },
        { text: 'duck', emoji: '🦆' },
        { text: 'fish', emoji: '🐟' },
      ],
      correct: 'dog',
      level: 1
    },
    {
      type: 'sound-to-letter',
      prompt: 'Which word starts with "M" sound?',
      target: 'M',
      options: [
        { text: 'moon', emoji: '🌙' },
        { text: 'mat', emoji: '🪑' },
        { text: 'sun', emoji: '☀️' },
      ],
      correct: 'moon',
      level: 1
    },
    {
      type: 'sound-to-letter',
      prompt: 'Which word starts with "F" sound?',
      target: 'F',
      options: [
        { text: 'fish', emoji: '🐟' },
        { text: 'ball', emoji: '🏀' },
        { text: 'cat', emoji: '🐱' },
      ],
      correct: 'fish',
      level: 1
    },
    {
      type: 'sound-to-letter',
      prompt: 'Which word starts with "S" sound?',
      target: 'S',
      options: [
        { text: 'sun', emoji: '☀️' },
        { text: 'moon', emoji: '🌙' },
        { text: 'ball', emoji: '🏀' },
      ],
      correct: 'sun',
      level: 1
    }
  ];

  const allQuestions = currentLevel === 0 ? level0Questions : level1Questions;
  const currentQ = allQuestions[currentQuestion];

  useEffect(() => {
    startPulseAnimation();
  }, [currentQuestion]);

  useEffect(() => {
    const loadPreference = async () => {
      try {
        const stored = await AsyncStorage.getItem('audioEnabled');
        if (stored !== null) {
          setSoundEnabled(JSON.parse(stored));
        }
      } catch {}
    };
    loadPreference();

    return () => {
      Speech.stop();
    };
  }, []);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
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

    // Speak feedback
    if (soundEnabled) {
      try {
        Speech.stop();
        Speech.speak(isCorrect ? 'Correct!' : 'Try again!', {
          language: 'en',
          pitch: isCorrect ? 1.1 : 0.9,
          rate: 0.95,
        });
      } catch {}
    }

    // Animate feedback
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.6,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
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
    }, 2000);
  };

  const getButtonStyle = (option: { text: string; emoji: string }) => {
    if (!showResult) {
      return styles.optionButton;
    }

    if (option.text === currentQ.correct) {
      return [styles.optionButton, styles.correctButton];
    }

    if (option.text === selectedAnswer && option.text !== currentQ.correct) {
      return [styles.optionButton, styles.incorrectButton];
    }

    return [styles.optionButton, styles.disabledButton];
  };

  if (gameComplete) {
    const totalQuestions = level0Questions.length + level1Questions.length;
    return (
      <LinearGradient colors={['#9C27B0', '#BA68C8']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🕵️🏆</Text>
            <Text style={styles.completionTitle}>Case Solved!</Text>
            <Text style={styles.scoreText}>
              You solved {score} out of {totalQuestions} mysteries!
            </Text>
            <Text style={styles.completionMessage}>
              Excellent detective work! You're becoming a sound expert!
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
              <Text style={styles.finishButtonText}>Continue Investigation</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#9C27B0', '#BA68C8']} style={styles.container}>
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
          <Text style={styles.detectiveTitle}>🔍 Sound Detective 🔍</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {currentLevel === 0 ? 'Rhyming & Initial Sounds' : 'Sound-to-Letter'}
            </Text>
          </View>
          
          <View style={styles.detectiveContainer}>
            <Animated.Text style={[
              styles.detectiveEmoji,
              { transform: [{ scale: pulseAnim }] }
            ]}>
              🕵️‍♂️
            </Animated.Text>
            <View style={styles.speechBubble}>
              <Text style={styles.speechText}>{currentQ.prompt}</Text>
            </View>
          </View>

          <View style={styles.targetContainer}>
            <TouchableOpacity
              style={styles.targetButton}
              onPress={() => {
                if (!soundEnabled) return;
                try {
                  Speech.stop();
                  const toSpeak = currentQ.type === 'sound-to-letter'
                    ? `${currentQ.prompt}. The target sound is ${currentQ.target}`
                    : `${currentQ.prompt}`;
                  Speech.speak(toSpeak, {
                    language: 'en',
                    pitch: 1.0,
                    rate: 0.95,
                  });
                } catch {}
              }}
            >
              <Volume2 size={20} color="#9C27B0" />
              <Text style={styles.targetWord}>
                {currentQ.type === 'sound-to-letter' ? `"${currentQ.target}"` : `"${currentQ.target}"`}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.instructionText}>Choose the correct clue:</Text>

          <Animated.View style={[
            styles.optionsContainer,
            { opacity: fadeAnim }
          ]}>
            {currentQ.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={getButtonStyle(option)}
                onPress={() => !showResult && handleAnswer(option.text)}
                disabled={showResult}
              >
                <Text style={styles.optionEmoji}>{option.emoji}</Text>
                <Text style={styles.optionText}>{option.text.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {showResult && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackEmoji}>
                {selectedAnswer === currentQ.correct ? '🎉' : '🤔'}
              </Text>
              <Text style={styles.feedbackText}>
                {selectedAnswer === currentQ.correct 
                  ? 'Mystery solved!'
                  : 'Keep investigating!'}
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
  detectiveTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#9C27B0',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9C27B0',
  },
  detectiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    maxWidth: '100%',
  },
  detectiveEmoji: {
    fontSize: 40,
    marginRight: 15,
  },
  speechBubble: {
    backgroundColor: '#F3E5F5',
    padding: 15,
    borderRadius: 16,
    flex: 1,
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  speechText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
  },
  targetContainer: {
    marginVertical: 20,
  },
  targetButton: {
    backgroundColor: '#F3E5F5',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  targetWord: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#9C27B0',
    marginLeft: 10,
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
    gap: 15,
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#E9ECEF',
    alignItems: 'center',
    minWidth: 100,
    minHeight: 80,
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
  optionEmoji: {
    fontSize: 24,
    marginBottom: 5,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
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
    color: '#9C27B0',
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
    color: '#9C27B0',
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
    backgroundColor: '#9C27B0',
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