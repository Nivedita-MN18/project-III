import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Play, Volume2 } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';

interface MemoryEchoGameProps {
  onComplete: () => void;
}

interface Sequence {
  items: string[];
  type: 'visual' | 'audio';
  level: number;
}

export default function MemoryEchoGame({ onComplete }: MemoryEchoGameProps) {
  const { speak, stop } = useSpeech();
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentSequence, setCurrentSequence] = useState<Sequence>({ items: [], type: 'visual', level: 0 });
  const [showSequence, setShowSequence] = useState(false);
  const [waitingForResponse, setWaitingForResponse] = useState(false);
  const [userResponse, setUserResponse] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [maxLevel, setMaxLevel] = useState(2);
  const [gameComplete, setGameComplete] = useState(false);
  const [sequenceType, setSequenceType] = useState<'visual' | 'audio'>('visual');
  const [sequenceLength, setSequenceLength] = useState(2);
  
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(1);

  // Level 0: 2-3 Item Sequences (Visual)
  const level0Options = ['🐱', '🐶', '🐰'];
  
  // Level 1: 4-5 Item Sequences (Numbers and Animals)
  const level1Numbers = ['1', '2', '3', '4'];
  const level1Animals = ['🐱', '🐶', '🐰', '🐸'];

  useEffect(() => {
    generateSequence();
  }, [currentLevel, sequenceType, sequenceLength]);

  const generateSequence = () => {
    let options: string[] = [];
    
    if (currentLevel === 0) {
      options = level0Options;
    } else {
      options = sequenceType === 'visual' ? level1Animals : level1Numbers;
    }
    
    const items: string[] = [];
    for (let i = 0; i < sequenceLength; i++) {
      const randomIndex = Math.floor(Math.random() * options.length);
      items.push(options[randomIndex]);
    }
    
    setCurrentSequence({ 
      items, 
      type: sequenceType, 
      level: currentLevel 
    });
  };

  const playSequence = () => {
    setShowSequence(true);
    setWaitingForResponse(false);
    setUserResponse([]);
    
    // Show each item briefly
    currentSequence.items.forEach((item, index) => {
      setTimeout(() => {
        if (sequenceType === 'audio') {
          speak(String(item), { rate: 1.0 });
        }
        if (index === currentSequence.items.length - 1) {
          // After last item, wait then ask for response
          setTimeout(() => {
            setShowSequence(false);
            setWaitingForResponse(true);
          }, 1000);
        }
      }, (index + 1) * 1000);
    });

    // Animate sequence display
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const submitResponse = () => {
    setAttempts(attempts + 1);
    const correct = userResponse.join(',') === currentSequence.items.join(',');
    if (correct) {
      setScore(score + 1);
      if (sequenceLength > maxLevel) {
        setMaxLevel(sequenceLength);
      }
      
      // Level progression
      if (currentLevel === 0 && sequenceLength < 3) {
        // Increase length in Level 0
        setSequenceLength(sequenceLength + 1);
      } else if (currentLevel === 0 && sequenceLength === 3) {
        // Move to Level 1
        setCurrentLevel(1);
        setSequenceLength(4);
        setSequenceType('visual');
      } else if (currentLevel === 1 && sequenceLength < 5) {
        // Increase length in Level 1
        setSequenceLength(sequenceLength + 1);
      } else if (currentLevel === 1 && sequenceType === 'visual') {
        // Switch to numbers
        setSequenceType('audio');
        setSequenceLength(4);
      } else {
        // Game complete
        setGameComplete(true);
        return;
      }
      
      setWaitingForResponse(false);
      generateSequence();
      
      // Animate success
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Try again with same level or end if too many attempts
      if (attempts >= 8) {
        setGameComplete(true);
      } else {
        setWaitingForResponse(false);
        generateSequence();
      }
    }
  };

  const getCurrentItem = () => {
    const timeElapsed = Date.now() % (currentSequence.items.length * 1000);
    const currentIndex = Math.floor(timeElapsed / 1000);
    return currentSequence.items[currentIndex] || currentSequence.items[0];
  };

  if (gameComplete) {
    return (
      <LinearGradient colors={['#607D8B', '#78909C']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🧠🏆</Text>
            <Text style={styles.completionTitle}>Memory Master!</Text>
            <Text style={styles.scoreText}>
              You completed {score} sequences successfully!
            </Text>
            <Text style={styles.maxLevelText}>
              Longest sequence: {maxLevel} items
            </Text>
            <Text style={styles.completionMessage}>
              Amazing memory work! Your brain is getting stronger at remembering sequences!
            </Text>
            
            <View style={styles.starsContainer}>
              {[...Array(3)].map((_, index) => (
                <Star
                  key={index}
                  size={30}
                  color={index < Math.ceil(maxLevel / 2) ? '#FFD93D' : '#E0E0E0'}
                  fill={index < Math.ceil(maxLevel / 2) ? '#FFD93D' : 'transparent'}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.finishButton} onPress={onComplete}>
              <Text style={styles.finishButtonText}>Continue Journey</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#607D8B', '#78909C']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progress}>
          Level {currentLevel} - {sequenceLength} items ({sequenceType})
        </Text>
        <View style={styles.scoreContainer}>
          <Star size={20} color="#FFD93D" fill="#FFD93D" />
          <Text style={styles.scoreDisplay}>{score}</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.questionCard}>
          <Text style={styles.gameTitle}>🧠 Memory Echo 🧠</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {currentLevel === 0 ? 'Level 0: 2-3 Items' : 'Level 1: 4-5 Items'}
            </Text>
          </View>
          
          <View style={styles.brainContainer}>
            <Animated.Text style={[
              styles.brainEmoji,
              { transform: [{ scale: scaleAnim }] }
            ]}>
              🧠
            </Animated.Text>
            <Text style={styles.typeLabel}>
              {sequenceType === 'visual' ? 'Visual Memory' : 'Number Memory'}
            </Text>
          </View>

          <Text style={styles.levelInfo}>
            Remember {sequenceLength} {sequenceType === 'visual' ? 'images' : 'numbers'} in order
          </Text>

          {!showSequence && !waitingForResponse && (
            <View style={styles.startContainer}>
              <Text style={styles.instructionText}>
                Watch/listen carefully to the sequence, then repeat it back in the same order!
              </Text>
              
              <TouchableOpacity style={styles.playButton} onPress={playSequence}>
                <Play size={24} color="#FFFFFF" />
                <Text style={styles.playButtonText}>Show Sequence</Text>
                <Volume2 size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {showSequence && (
            <Animated.View style={[
              styles.sequenceContainer,
              { opacity: fadeAnim }
            ]}>
              <Text style={styles.sequenceTitle}>Watch & Remember:</Text>
              <View style={styles.sequenceDisplay}>
                {currentSequence.items.map((item, index) => (
                  <View
                    key={index}
                    style={[
                      styles.sequenceItem,
                      sequenceType === 'audio' && styles.numberItem
                    ]}
                  >
                    <Text style={[
                      styles.sequenceText,
                      sequenceType === 'audio' && styles.numberText
                    ]}>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.listeningText}>{sequenceType === 'audio' ? '🔊 Listen carefully...' : '👀 Watch carefully...'}</Text>
            </Animated.View>
          )}

          {waitingForResponse && (
            <View style={styles.responseContainer}>
              <Text style={styles.responseTitle}>Your turn!</Text>
              <Text style={styles.responseInstructions}>
                Say the {sequenceType === 'visual' ? 'images' : 'numbers'} back in the same order:
              </Text>
              
              <View style={styles.sequenceReminder}>
                <Text style={styles.reminderText}>
                  ({currentSequence.items.join(' → ')})
                </Text>
              </View>

              <View style={styles.inputPad}>
                {currentSequence.items.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.padButton, sequenceType === 'audio' && styles.padNumber]}
                    onPress={() => setUserResponse([...userResponse, item])}
                  >
                    <Text style={[styles.padText, sequenceType === 'audio' && styles.padNumberText]}>
                      {sequenceType === 'audio' ? item : '●'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.responseButtons}>
                <TouchableOpacity
                  style={styles.correctButton}
                  onPress={submitResponse}
                >
                  <Text style={styles.correctButtonText}>Submit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.incorrectButton}
                  onPress={() => setUserResponse([])}
                >
                  <Text style={styles.incorrectButtonText}>Clear</Text>
                </TouchableOpacity>
              </View>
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
    minHeight: 400,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#607D8B',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#ECEFF1',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#607D8B',
  },
  brainContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  brainEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
  },
  levelInfo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 25,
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
    backgroundColor: '#607D8B',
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
  sequenceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  sequenceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  sequenceDisplay: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 25,
  },
  sequenceItem: {
    backgroundColor: '#E8F5E8',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#4CAF50',
    minWidth: 60,
    alignItems: 'center',
  },
  numberItem: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  sequenceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
  },
  numberText: {
    color: '#2196F3',
  },
  listeningText: {
    fontSize: 16,
    color: '#607D8B',
    fontWeight: '600',
  },
  responseContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  responseTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#607D8B',
    marginBottom: 15,
  },
  responseInstructions: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  sequenceReminder: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  reminderText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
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
  responseButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  correctButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
  },
  correctButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  incorrectButton: {
    backgroundColor: '#FF9800',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
  },
  incorrectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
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
    color: '#607D8B',
    marginBottom: 10,
    textAlign: 'center',
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  maxLevelText: {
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
    backgroundColor: '#607D8B',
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