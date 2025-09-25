import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Volume2, Play } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';

interface StoryExplorerGameProps {
  onComplete: () => void;
}

interface Question {
  question: string;
  options: string[];
  correct: number;
}

interface StoryData {
  title: string;
  content: string;
  questions: Question[];
  level: number;
}

export default function StoryExplorerGame({ onComplete }: StoryExplorerGameProps) {
  const { speak, stop } = useSpeech();
  const [currentStory, setCurrentStory] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  
  const fadeAnim = new Animated.Value(1);

  // Level 0: Single sentence
  const level0Stories: StoryData[] = [
    {
      title: "The Sleeping Lion",
      content: "The lion is sleeping.",
      questions: [
        {
          question: "Who is sleeping?",
          options: ["Lion 🦁", "Dog 🐶", "Cat 🐱"],
          correct: 0
        }
      ],
      level: 0
    },
    {
      title: "The Flying Bird",
      content: "The bird is flying.",
      questions: [
        {
          question: "Who is flying?",
          options: ["Bird 🐦", "Fish 🐟", "Cat 🐱"],
          correct: 0
        }
      ],
      level: 0
    }
  ];

  // Level 1: 2-3 sentences
  const level1Stories: StoryData[] = [
    {
      title: "The Dog and the Tree",
      content: "The dog runs to the tree. It sees a cat.",
      questions: [
        {
          question: "Who runs?",
          options: ["Dog 🐶", "Cat 🐱", "Bird 🐦"],
          correct: 0
        }
      ],
      level: 1
    },
    {
      title: "The Fish Under the Rock",
      content: "The fish swims fast. It hides under a rock.",
      questions: [
        {
          question: "Who hides?",
          options: ["Fish 🐟", "Bird 🐦", "Frog 🐸"],
          correct: 0
        }
      ],
      level: 1
    }
  ];

  const allStories = [...level0Stories, ...level1Stories];
  const story = allStories[currentStory];
  const question = story.questions[currentQuestion];

  const playStory = () => {
    setIsListening(true);
    try {
      speak(story.content, { rate: 0.95 });
    } catch {}
    // Simulate story playing for 3-5 seconds based on length
    const playTime = story.level === 0 ? 3000 : 5000;
    setTimeout(() => {
      setIsListening(false);
      setShowQuestions(true);
    }, playTime);
  };

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setShowResult(true);

    const isCorrect = answerIndex === question.correct;
    if (isCorrect) {
      setScore(score + 1);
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
      if (currentQuestion < story.questions.length - 1) {
        // Next question
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else if (currentStory < allStories.length - 1) {
        // Next story
        setCurrentStory(currentStory + 1);
        setCurrentQuestion(0);
        setSelectedAnswer(null);
        setShowResult(false);
        setShowQuestions(false);
        setIsListening(false);
      } else {
        // Game complete
        setGameComplete(true);
      }
    }, 2000);
  };

  const getButtonStyle = (optionIndex: number) => {
    if (!showResult) {
      return styles.optionButton;
    }

    if (optionIndex === question.correct) {
      return [styles.optionButton, styles.correctButton];
    }

    if (optionIndex === selectedAnswer && optionIndex !== question.correct) {
      return [styles.optionButton, styles.incorrectButton];
    }

    return [styles.optionButton, styles.disabledButton];
  };

  const getButtonTextStyle = (optionIndex: number) => {
    if (!showResult) {
      return styles.optionText;
    }

    if (optionIndex === question.correct) {
      return [styles.optionText, styles.correctText];
    }

    if (optionIndex === selectedAnswer && optionIndex !== question.correct) {
      return [styles.optionText, styles.incorrectText];
    }

    return [styles.optionText, styles.disabledText];
  };

  if (gameComplete) {
    const totalQuestions = allStories.reduce((sum, story) => sum + story.questions.length, 0);
    const percentage = Math.round((score / totalQuestions) * 100);

    return (
      <LinearGradient colors={['#00BCD4', '#4DD0E1']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🦉🏆</Text>
            <Text style={styles.completionTitle}>Exploration Complete!</Text>
            <Text style={styles.scoreText}>
              You answered {score} out of {totalQuestions} questions correctly!
            </Text>
            <Text style={styles.percentageText}>
              Comprehension Score: {percentage}%
            </Text>
            <Text style={styles.completionMessage}>
              Fantastic listening! You're becoming an excellent story explorer!
            </Text>
            
            <View style={styles.starsContainer}>
              {[...Array(3)].map((_, index) => (
                <Star
                  key={index}
                  size={30}
                  color={index < Math.ceil((percentage / 100) * 3) ? '#FFD93D' : '#E0E0E0'}
                  fill={index < Math.ceil((percentage / 100) * 3) ? '#FFD93D' : 'transparent'}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.finishButton} onPress={onComplete}>
              <Text style={styles.finishButtonText}>Continue Exploring</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#00BCD4', '#4DD0E1']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progress}>
          {story.level === 0 ? 'Level 0' : 'Level 1'} - Story {currentStory + 1} of {allStories.length}
        </Text>
        <View style={styles.scoreContainer}>
          <Star size={20} color="#FFD93D" fill="#FFD93D" />
          <Text style={styles.scoreDisplay}>{score}</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.questionCard}>
          <Text style={styles.gameTitle}>🦉 Story Explorer 🦉</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {story.level === 0 ? 'Level 0: Single Sentence' : 'Level 1: 2-3 Sentences'}
            </Text>
          </View>
          
          <View style={styles.owlContainer}>
            <Text style={styles.owlEmoji}>🦉</Text>
            <Text style={styles.storyTitle}>{story.title}</Text>
          </View>

          {!showQuestions && !isListening && (
            <View style={styles.startContainer}>
              <Text style={styles.instructionText}>
                Listen carefully to the wise owl's story, then answer questions about what you heard!
              </Text>
              
              <TouchableOpacity style={styles.playButton} onPress={playStory}>
                <Play size={24} color="#FFFFFF" />
                <Text style={styles.playButtonText}>Listen to Story</Text>
                <Volume2 size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {isListening && (
            <View style={styles.listeningContainer}>
              <View style={styles.storyDisplay}>
                <Text style={styles.storyText}>{story.content}</Text>
              </View>
              <View style={styles.audioIndicator}>
                <Text style={styles.audioText}>🔊 Listen carefully...</Text>
                <View style={styles.waveform}>
                  <View style={styles.wave} />
                  <View style={styles.wave} />
                  <View style={styles.wave} />
                </View>
              </View>
            </View>
          )}

          {showQuestions && (
            <Animated.View style={[styles.questionContainer, { opacity: fadeAnim }]}>
              <Text style={styles.questionNumber}>
                Question {currentQuestion + 1} of {story.questions.length}
              </Text>
              
              <Text style={styles.questionText}>{question.question}</Text>

              <View style={styles.optionsContainer}>
                {question.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={getButtonStyle(index)}
                    onPress={() => !showResult && handleAnswer(index)}
                    disabled={showResult}
                  >
                    <Text style={getButtonTextStyle(index)}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {showResult && (
                <View style={styles.feedbackContainer}>
                  <Text style={styles.feedbackEmoji}>
                    {selectedAnswer === question.correct ? '🎉' : '🤔'}
                  </Text>
                  <Text style={styles.feedbackText}>
                    {selectedAnswer === question.correct 
                      ? 'Excellent listening!'
                      : 'Keep exploring!'}
                  </Text>
                </View>
              )}
            </Animated.View>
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
    minHeight: 400,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00BCD4',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#E0F2F1',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00BCD4',
  },
  owlContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  owlEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  storyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  startContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  playButton: {
    backgroundColor: '#00BCD4',
    borderRadius: 20,
    paddingHorizontal: 25,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  listeningContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
  },
  storyDisplay: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  storyText: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
    textAlign: 'center',
  },
  audioIndicator: {
    alignItems: 'center',
  },
  audioText: {
    fontSize: 16,
    color: '#00BCD4',
    fontWeight: '600',
    marginBottom: 15,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  wave: {
    width: 4,
    height: 20,
    backgroundColor: '#00BCD4',
    borderRadius: 2,
  },
  questionContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
  },
  questionNumber: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 24,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 20,
    width: '100%',
  },
  optionButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#E9ECEF',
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
    fontSize: 16,
    fontWeight: '600',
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
    color: '#00BCD4',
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
    color: '#00BCD4',
    marginBottom: 10,
    textAlign: 'center',
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  percentageText: {
    fontSize: 16,
    color: '#666',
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
    backgroundColor: '#00BCD4',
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