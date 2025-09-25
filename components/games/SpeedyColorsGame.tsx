import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Play, Pause, RotateCcw } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';

interface SpeedyColorsGameProps {
  onComplete: () => void;
}

interface NameItem {
  name: string;
  color: string;
  emoji?: string;
  shape?: string;
}

export default function SpeedyColorsGame({ onComplete }: SpeedyColorsGameProps) {
  const [currentSet, setCurrentSet] = useState<'level0' | 'level1'>('level0');
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [completedSets, setCompletedSets] = useState<string[]>([]);
  const [gameComplete, setGameComplete] = useState(false);
  const [results, setResults] = useState<{[key: string]: number}>({});
  const { speak } = useSpeech();

  // Level 0: 3 Items
  const level0Items: NameItem[] = [
    { name: 'RED', color: '#F44336', shape: 'circle' },
    { name: 'BLUE', color: '#2196F3', shape: 'square' },
    { name: 'GREEN', color: '#4CAF50', shape: 'triangle' },
  ];

  // Level 1: 5-6 Items (Numbers, Objects, Colors)
  const level1Items: NameItem[] = [
    { name: '1', color: '#333' },
    { name: '2', color: '#333' },
    { name: 'CAT', color: '#333', emoji: '🐱' },
    { name: 'RED', color: '#F44336' },
    { name: '3', color: '#333' },
  ];

  const currentItems = currentSet === 'level0' ? level0Items : level1Items;

  useEffect(() => {
    let interval: number | null = null;
    if (isActive) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1);
      }, 100);
    } else if (!isActive && timer !== 0) {
      if (interval) clearInterval(interval as number);
    }
    return () => {
      if (interval) clearInterval(interval as number);
    };
  }, [isActive, timer]);

  const startTimer = () => {
    setIsActive(true);
    setTimer(0);
    speak(getInstructions());
  };

  const stopTimer = () => {
    setIsActive(false);
    const timeInSeconds = timer / 10;
    const newResults = { ...results, [currentSet]: timeInSeconds };
    setResults(newResults);
    
    const newCompletedSets = [...completedSets, currentSet];
    setCompletedSets(newCompletedSets);
    
    if (newCompletedSets.length === 2) {
      setGameComplete(true);
    } else {
      // Move to next level
      if (currentSet === 'level0') {
        setCurrentSet('level1');
        setTimer(0);
        setIsActive(false);
      }
    }
  };

  const resetTimer = () => {
    setTimer(0);
    setIsActive(false);
  };

  const getSetTitle = () => {
    switch (currentSet) {
      case 'level0': return 'Level 0: Name the Shapes & Colors';
      case 'level1': return 'Level 1: Numbers, Objects & Colors';
      default: return '';
    }
  };

  const getSetEmoji = () => {
    switch (currentSet) {
      case 'level0': return '🔴🔵🟢';
      case 'level1': return '🔢🎯🌈';
      default: return '';
    }
  };

  const getInstructions = () => {
    switch (currentSet) {
      case 'level0': return 'Say the color and shape as fast as you can!';
      case 'level1': return 'Say each item as fast as you can!';
      default: return '';
    }
  };

  const renderShape = (item: NameItem) => {
    const shapeStyle = {
      width: 40,
      height: 40,
      backgroundColor: item.color,
    };

    switch (item.shape) {
      case 'circle':
        return <View style={[shapeStyle, { borderRadius: 20 }]} />;
      case 'square':
        return <View style={shapeStyle} />;
      case 'triangle':
        return (
          <View style={[shapeStyle, { 
            backgroundColor: 'transparent',
            borderLeftWidth: 20,
            borderRightWidth: 20,
            borderBottomWidth: 35,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: item.color,
            width: 0,
            height: 0,
          }]} />
        );
      default:
        return null;
    }
  };

  if (gameComplete) {
    const totalTime = Object.values(results).reduce((sum, time) => sum + time, 0);
    const totalItems = level0Items.length + level1Items.length;
    const avgTime = totalTime / totalItems;

    return (
      <LinearGradient colors={['#FF9800', '#FFB74D']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🏃‍♂️🏆</Text>
            <Text style={styles.completionTitle}>Speed Champion!</Text>
            
            <View style={styles.resultsContainer}>
              <Text style={styles.resultsTitle}>Your Times:</Text>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>🔴 Level 0 (3 items):</Text>
                <Text style={styles.resultTime}>{results.level0?.toFixed(1)}s</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>🔢 Level 1 (5 items):</Text>
                <Text style={styles.resultTime}>{results.level1?.toFixed(1)}s</Text>
              </View>
              <View style={styles.totalResult}>
                <Text style={styles.totalLabel}>Average per item:</Text>
                <Text style={styles.totalTime}>{avgTime.toFixed(1)}s</Text>
              </View>
            </View>

            <Text style={styles.completionMessage}>
              Great speed! You're getting faster at naming things quickly!
            </Text>
            
            <View style={styles.starsContainer}>
              {[...Array(3)].map((_, index) => (
                <Star
                  key={index}
                  size={30}
                  color={avgTime < 1.5 ? '#FFD93D' : index < 2 ? '#FFD93D' : '#E0E0E0'}
                  fill={avgTime < 1.5 ? '#FFD93D' : index < 2 ? '#FFD93D' : 'transparent'}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.finishButton} onPress={onComplete}>
              <Text style={styles.finishButtonText}>Continue Racing</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#FF9800', '#FFB74D']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.setProgress}>
          {currentSet === 'level0' ? 'Level 0' : 'Level 1'}
        </Text>
        <View style={styles.timerDisplay}>
          <Text style={styles.timerText}>
            {(timer / 10).toFixed(1)}s
          </Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.questionCard}>
          <Text style={styles.gameTitle}>🏃‍♂️ Speedy Colors 🏃‍♂️</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {currentSet === 'level0' ? 'Level 0: 3 Items' : 'Level 1: 5-6 Items'}
            </Text>
          </View>
          
          <View style={styles.setHeader}>
            <Text style={styles.setEmoji}>{getSetEmoji()}</Text>
            <Text style={styles.setTitle}>{getSetTitle()}</Text>
          </View>

          <Text style={styles.instructions}>{getInstructions()}</Text>

          <View style={styles.itemsGrid}>
            {currentItems.map((item, index) => (
              <View
                key={index}
                style={[
                  styles.itemContainer,
                  currentSet === 'level0' && { backgroundColor: '#F8F9FA' }
                ]}
              >
                {currentSet === 'level0' && renderShape(item)}
                {item.emoji && (
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                )}
                <Text style={[
                  styles.itemText,
                  { color: item.color }
                ]}>
                  {item.name}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.controlsContainer}>
            {!isActive && completedSets.length === 0 && (
              <Text style={styles.parentNote}>
                📝 Parent: Tap START when ready, then STOP when finished
              </Text>
            )}
            
            <View style={styles.buttonContainer}>
              {!isActive ? (
                <TouchableOpacity
                  style={styles.startButton}
                  onPress={startTimer}
                >
                  <Play size={20} color="#FFFFFF" />
                  <Text style={styles.startButtonText}>START</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.stopButton}
                  onPress={stopTimer}
                >
                  <Pause size={20} color="#FFFFFF" />
                  <Text style={styles.stopButtonText}>STOP</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetTimer}
              >
                <RotateCcw size={20} color="#FF9800" />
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
  setProgress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  timerDisplay: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '600',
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
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF9800',
  },
  setHeader: {
    alignItems: 'center',
    marginBottom: 15,
  },
  setEmoji: {
    fontSize: 30,
    marginBottom: 10,
  },
  setTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  instructions: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 25,
    maxWidth: '100%',
  },
  itemContainer: {
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    minWidth: 80,
    minHeight: 80,
    justifyContent: 'center',
  },
  itemEmoji: {
    fontSize: 20,
    marginBottom: 5,
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
  },
  controlsContainer: {
    alignItems: 'center',
    width: '100%',
  },
  parentNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
    backgroundColor: '#F0F0F0',
    padding: 10,
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: '#F44336',
    borderRadius: 16,
    paddingHorizontal: 25,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stopButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#FF9800',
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
    padding: 30,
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
    color: '#FF9800',
    marginBottom: 20,
    textAlign: 'center',
  },
  resultsContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    width: '100%',
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultLabel: {
    fontSize: 14,
    color: '#666',
  },
  resultTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalResult: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
  },
  totalTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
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
    backgroundColor: '#FF9800',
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