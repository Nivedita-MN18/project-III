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

interface AlienWordsGameProps {
  onComplete: () => void;
}

interface Word {
  word: string;
  type: 'real' | 'alien';
  level: number;
}

export default function AlienWordsGame({ onComplete }: AlienWordsGameProps) {
  const { speak } = useSpeech();
  const [currentWord, setCurrentWord] = useState(0);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [currentLevel, setCurrentLevel] = useState(0);
  
  const scaleAnim = new Animated.Value(1);
  const glowAnim = new Animated.Value(0);

  // Level 0: 3 Letters (CVC words)
  const level0Words: Word[] = [
    { word: 'cat', type: 'real', level: 0 },
    { word: 'fip', type: 'alien', level: 0 },
    { word: 'dog', type: 'real', level: 0 },
    { word: 'bam', type: 'alien', level: 0 },
    { word: 'sun', type: 'real', level: 0 },
    { word: 'zop', type: 'alien', level: 0 },
    { word: 'run', type: 'real', level: 0 },
    { word: 'mip', type: 'alien', level: 0 },
  ];

  // Level 1: 4 Letters
  const level1Words: Word[] = [
    { word: 'ball', type: 'real', level: 1 },
    { word: 'vop', type: 'alien', level: 1 },
    { word: 'fish', type: 'real', level: 1 },
    { word: 'zud', type: 'alien', level: 1 },
    { word: 'jump', type: 'real', level: 1 },
    { word: 'blim', type: 'alien', level: 1 },
    { word: 'stop', type: 'real', level: 1 },
    { word: 'grix', type: 'alien', level: 1 },
  ];

  const allWords = currentLevel === 0 ? level0Words : level1Words;
  const currentW = allWords[currentWord];

  useEffect(() => {
    startAnimations();
  }, [currentWord]);

  const startAnimations = () => {
    // Word pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Alien glow animation
    if (currentW?.type === 'alien') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  };

  const handleClassify = (choice: 'real' | 'alien') => {
    setAttempts(attempts + 1);
    const isCorrect = currentW?.type === choice;
    if (isCorrect) setScore(score + 1);
    setTimeout(() => {
      if (currentWord < allWords.length - 1) {
        setCurrentWord(currentWord + 1);
      } else if (currentLevel === 0) {
        setCurrentLevel(1);
        setCurrentWord(0);
      } else {
        setGameComplete(true);
      }
    }, 800);
  };

  const startReading = () => {
    setShowInstructions(false);
  };

  if (showInstructions) {
    return (
      <LinearGradient colors={['#3F51B5', '#5C6BC0']} style={styles.container}>
        <View style={styles.instructionsContainer}>
          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsEmoji}>🛸👽</Text>
            <Text style={styles.instructionsTitle}>Welcome to Space!</Text>
            
            <View style={styles.explanationContainer}>
              <View style={styles.wordExample}>
                <Text style={styles.exampleLabel}>Level 0 - Earth Words (3 letters):</Text>
                <Text style={styles.earthWord}>cat, dog, sun</Text>
                <Text style={styles.exampleDesc}>Simple CVC words you know!</Text>
              </View>
              
              <View style={styles.wordExample}>
                <Text style={styles.exampleLabel}>Level 0 - Alien Words (3 letters):</Text>
                <Text style={styles.alienWord}>fip, bam, zop</Text>
                <Text style={styles.exampleDesc}>Made-up space words!</Text>
              </View>

              <View style={styles.wordExample}>
                <Text style={styles.exampleLabel}>Level 1 - Longer Words (4 letters):</Text>
                <Text style={styles.earthWord}>ball, fish</Text>
                <Text style={styles.alienWord}>vop, zud</Text>
                <Text style={styles.exampleDesc}>Real and alien 4-letter words!</Text>
              </View>
            </View>

            <Text style={styles.instructionsText}>
              Read each word aloud - both Earth words and mysterious alien words! 
              Don't worry if alien words sound funny - that's normal!
            </Text>

            <Text style={styles.parentNote}>
              📝 Parent: Listen and tap ✓ for any good attempt, ✗ if child can't read it
            </Text>

            <TouchableOpacity style={styles.startReadingButton} onPress={startReading}>
              <Text style={styles.startReadingText}>Start Reading Mission</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  if (gameComplete) {
    const totalWords = level0Words.length + level1Words.length;
    const percentage = Math.round((score / attempts) * 100);
    
    return (
      <LinearGradient colors={['#3F51B5', '#5C6BC0']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🚀🏆</Text>
            <Text style={styles.completionTitle}>Mission Complete!</Text>
            <Text style={styles.scoreText}>
              You read {score} out of {attempts} words successfully!
            </Text>
            <Text style={styles.percentageText}>
              Success Rate: {percentage}%
            </Text>
            <Text style={styles.completionMessage}>
              Amazing work reading both Earth words and alien words! 
              You're becoming a space reading expert!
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
              <Text style={styles.finishButtonText}>Return to Earth</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#3F51B5', '#5C6BC0']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progress}>
          Level {currentLevel} - {currentWord + 1} of {allWords.length}
        </Text>
        <View style={styles.scoreContainer}>
          <Star size={20} color="#FFD93D" fill="#FFD93D" />
          <Text style={styles.scoreDisplay}>{score}</Text>
        </View>
      </View>

      <View style={styles.spaceBackground}>
        <Text style={styles.stars}>✨</Text>
        <Text style={styles.stars}>⭐</Text>
        <Text style={styles.stars}>🌟</Text>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.questionCard}>
          <Text style={styles.spaceTitle}>🛸 Alien Words 🛸</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {currentLevel === 0 ? 'Level 0: 3 Letters' : 'Level 1: 4 Letters'}
            </Text>
          </View>
          
          <View style={styles.alienContainer}>
            <Animated.Text style={[
              styles.alienEmoji,
              currentW?.type === 'alien' && {
                opacity: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.7, 1],
                })
              }
            ]}>
              {currentW?.type === 'real' ? '🌍' : '👽'}
            </Animated.Text>
            <Text style={styles.typeLabel}>
              {currentW?.type === 'real' ? 'Earth Word' : 'Alien Word'}
            </Text>
          </View>

          <Animated.View style={[
            styles.wordContainer,
            { transform: [{ scale: scaleAnim }] }
          ]}>
            <TouchableOpacity 
              style={[
                styles.wordButton,
                currentW?.type === 'alien' && styles.alienWordButton
              ]}
              onPress={() => currentW && speak(currentW.word)}
            >
              <Volume2 size={20} color={currentW?.type === 'real' ? '#4CAF50' : '#E91E63'} />
              <Text style={[
                styles.wordText,
                currentW?.type === 'alien' && styles.alienWordText
              ]}>
                {currentW?.word.toUpperCase()}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.instructionText}>Is this word Real or Alien?</Text>

          <View style={styles.responseContainer}>
            <View style={styles.responseButtons}>
              <TouchableOpacity
                style={styles.successButton}
                onPress={() => handleClassify('real')}
              >
                <Text style={styles.successButtonText}>Real</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.failButton}
                onPress={() => handleClassify('alien')}
              >
                <Text style={styles.failButtonText}>Alien</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  spaceBackground: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    opacity: 0.3,
  },
  stars: {
    fontSize: 24,
    color: '#FFFFFF',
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
  spaceTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3F51B5',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#E8EAF6',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3F51B5',
  },
  alienContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  alienEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  wordContainer: {
    marginVertical: 20,
  },
  wordButton: {
    backgroundColor: '#E8F5E8',
    borderRadius: 20,
    paddingHorizontal: 30,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  alienWordButton: {
    backgroundColor: '#FCE4EC',
    borderColor: '#E91E63',
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginLeft: 10,
  },
  alienWordText: {
    color: '#E91E63',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  responseContainer: {
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    width: '100%',
  },
  parentInstruction: {
    fontSize: 14,
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
    fontWeight: '600',
  },
  responseButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  successButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
  },
  successButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  failButton: {
    backgroundColor: '#F44336',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
  },
  failButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  instructionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    width: '100%',
  },
  instructionsEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3F51B5',
    marginBottom: 20,
    textAlign: 'center',
  },
  explanationContainer: {
    gap: 15,
    marginBottom: 20,
    width: '100%',
  },
  wordExample: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  exampleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
    textAlign: 'center',
  },
  earthWord: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  alienWord: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 5,
  },
  exampleDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  instructionsText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  parentNote: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#F0F0F0',
    padding: 15,
    borderRadius: 12,
    textAlign: 'center',
    marginBottom: 25,
  },
  startReadingButton: {
    backgroundColor: '#3F51B5',
    borderRadius: 16,
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  startReadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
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
    color: '#3F51B5',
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
    backgroundColor: '#3F51B5',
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