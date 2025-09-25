import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Play, Pause, RotateCcw } from 'lucide-react-native';
import { useSpeech } from '@/hooks/useSpeech';

interface StorySprintGameProps {
  onComplete: () => void;
}

interface Story {
  title: string;
  content: string;
  wordCount: number;
  level: number;
}

export default function StorySprintGame({ onComplete }: StorySprintGameProps) {
  const { speak } = useSpeech();
  const [currentStory, setCurrentStory] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [errors, setErrors] = useState(0);
  const [completedStories, setCompletedStories] = useState<number[]>([]);
  const [gameComplete, setGameComplete] = useState(false);
  const [results, setResults] = useState<{[key: number]: {time: number, errors: number, wcpm: number}}>({});
  const [currentLevel, setCurrentLevel] = useState(0);

  // Level 0: Single Sentence
  const level0Stories: Story[] = [
    {
      title: "The Cat Runs",
      content: "The cat runs.",
      wordCount: 3,
      level: 0
    },
    {
      title: "A Dog Is Big",
      content: "A dog is big.",
      wordCount: 4,
      level: 0
    }
  ];

  // Level 1: 2-3 Sentences
  const level1Stories: Story[] = [
    {
      title: "The Sun and Cat",
      content: "The sun is hot. The cat sleeps.",
      wordCount: 7,
      level: 1
    },
    {
      title: "The Dog Plays",
      content: "The dog runs fast. It sees a ball. The dog is happy.",
      wordCount: 12,
      level: 1
    }
  ];

  const allStories = [...level0Stories, ...level1Stories];
  const story = allStories[currentStory];

  useEffect(() => {
    let interval: number | null = null;
    if (isReading) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1);
      }, 100);
    } else if (!isReading && timer !== 0) {
      if (interval) clearInterval(interval as number);
    }
    return () => {
      if (interval) clearInterval(interval as number);
    };
  }, [isReading, timer]);

  const startReading = () => {
    setIsReading(true);
    setTimer(0);
    setErrors(0);
    speak('Start reading the story out loud now');
  };

  const stopReading = () => {
    setIsReading(false);
    const timeInSeconds = timer / 10;
    const wcpm = Math.round(((story.wordCount - errors) / timeInSeconds) * 60);
    
    const newResults = { ...results, [currentStory]: { time: timeInSeconds, errors, wcpm } };
    setResults(newResults);
    
    const newCompletedStories = [...completedStories, currentStory];
    setCompletedStories(newCompletedStories);
    
    if (newCompletedStories.length === allStories.length) {
      setGameComplete(true);
    } else {
      // Move to next story after showing results
      setTimeout(() => {
        if (currentStory < allStories.length - 1) {
          setCurrentStory(currentStory + 1);
          setTimer(0);
          setErrors(0);
        }
      }, 2000);
    }
  };

  const resetReading = () => {
    setTimer(0);
    setErrors(0);
    setIsReading(false);
  };

  const addError = () => {
    setErrors(errors + 1);
  };

  const removeError = () => {
    if (errors > 0) {
      setErrors(errors - 1);
    }
  };

  if (gameComplete) {
    const avgWCPM = Math.round(
      Object.values(results).reduce((sum, result) => sum + result.wcpm, 0) / Object.keys(results).length
    );
    
    return (
      <LinearGradient colors={['#E91E63', '#F06292']} style={styles.container}>
        <View style={styles.completionContainer}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>📚🏆</Text>
            <Text style={styles.completionTitle}>Reading Sprint Complete!</Text>
            
            <View style={styles.resultsContainer}>
              <Text style={styles.resultsTitle}>Your Reading Results:</Text>
              {allStories.map((story, index) => (
                results[index] && (
                  <View key={index} style={styles.resultItem}>
                    <Text style={styles.storyTitle}>{story.title}</Text>
                    <Text style={styles.wcpmText}>
                      {results[index].wcpm} words per minute
                    </Text>
                    <Text style={styles.errorText}>
                      {results[index].errors} errors
                    </Text>
                  </View>
                )
              ))}
              <View style={styles.avgResult}>
                <Text style={styles.avgLabel}>Average Speed:</Text>
                <Text style={styles.avgWCPM}>{avgWCPM} WCPM</Text>
              </View>
            </View>

            <Text style={styles.completionMessage}>
              Excellent reading! You're becoming a speed reading champion!
            </Text>
            
            <View style={styles.starsContainer}>
              {[...Array(3)].map((_, index) => (
                <Star
                  key={index}
                  size={30}
                  color={avgWCPM > 30 ? '#FFD93D' : index < Math.ceil(avgWCPM / 15) ? '#FFD93D' : '#E0E0E0'}
                  fill={avgWCPM > 30 ? '#FFD93D' : index < Math.ceil(avgWCPM / 15) ? '#FFD93D' : 'transparent'}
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

  // Show results for completed story
  if (completedStories.includes(currentStory) && results[currentStory]) {
    const result = results[currentStory];
    return (
      <LinearGradient colors={['#E91E63', '#F06292']} style={styles.container}>
        <View style={styles.resultContainer}>
          <View style={styles.resultCard}>
            <Text style={styles.resultEmoji}>🎉</Text>
            <Text style={styles.resultTitle}>Story Complete!</Text>
            <Text style={styles.storyTitleResult}>{story.title}</Text>
            
            <View style={styles.metricsContainer}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Time:</Text>
                <Text style={styles.metricValue}>{result.time.toFixed(1)}s</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Errors:</Text>
                <Text style={styles.metricValue}>{result.errors}</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Speed:</Text>
                <Text style={styles.metricValue}>{result.wcpm} WCPM</Text>
              </View>
            </View>
            
            <Text style={styles.encouragementText}>
              {result.wcpm > 50 ? "Amazing speed!" : 
               result.wcpm > 20 ? "Great reading!" : 
               "Good job reading!"}
            </Text>
            
            {currentStory < allStories.length - 1 && (
              <Text style={styles.nextStoryText}>Get ready for the next story!</Text>
            )}
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#E91E63', '#F06292']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onComplete}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progress}>
          {story.level === 0 ? 'Level 0' : 'Level 1'} - Story {currentStory + 1} of {allStories.length}
        </Text>
        <View style={styles.timerDisplay}>
          <Text style={styles.timerText}>
            {(timer / 10).toFixed(1)}s
          </Text>
        </View>
      </View>

      <ScrollView style={styles.gameArea} showsVerticalScrollIndicator={false}>
        <View style={styles.storyCard}>
          <Text style={styles.gameTitle}>📚 Story Sprint 📚</Text>
          
          <View style={styles.levelIndicator}>
            <Text style={styles.levelText}>
              {story.level === 0 ? 'Level 0: Single Sentence' : 'Level 1: 2-3 Sentences'}
            </Text>
          </View>
          
          <Text style={styles.storyTitle}>{story.title}</Text>
          
          <Text style={styles.instructions}>
            Read this story aloud as quickly and accurately as you can!
          </Text>

          <View style={styles.storyContainer}>
            <ScrollView style={styles.storyScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.storyText}>
                {story.content}
              </Text>
            </ScrollView>
          </View>

          <View style={styles.metricsDisplay}>
            <Text style={styles.wordCount}>Words: {story.wordCount}</Text>
            <Text style={styles.errorCount}>Errors: {errors}</Text>
          </View>

          <View style={styles.controlsContainer}>
            <Text style={styles.parentNote}>
              📝 Parent: Start timer when child begins reading, track errors, stop when finished
            </Text>
            
            <View style={styles.buttonRow}>
              {!isReading ? (
                <TouchableOpacity style={styles.startButton} onPress={startReading}>
                  <Play size={20} color="#FFFFFF" />
                  <Text style={styles.startButtonText}>START</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.stopButton} onPress={stopReading}>
                  <Pause size={20} color="#FFFFFF" />
                  <Text style={styles.stopButtonText}>STOP</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity style={styles.resetButton} onPress={resetReading}>
                <RotateCcw size={20} color="#E91E63" />
              </TouchableOpacity>
            </View>

            <View style={styles.errorControls}>
              <Text style={styles.errorLabel}>Track Errors:</Text>
              <View style={styles.errorButtons}>
                <TouchableOpacity style={styles.errorButton} onPress={removeError}>
                  <Text style={styles.errorButtonText}>- Remove</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.errorButton} onPress={addError}>
                  <Text style={styles.errorButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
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
    padding: 20,
    paddingTop: 0,
  },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E91E63',
    textAlign: 'center',
    marginBottom: 10,
  },
  levelIndicator: {
    backgroundColor: '#FCE4EC',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 15,
    alignSelf: 'center',
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E91E63',
  },
  storyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
  },
  instructions: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  storyContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 15,
    maxHeight: 150,
  },
  storyScroll: {
    padding: 15,
  },
  storyText: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
    textAlign: 'center',
  },
  metricsDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  wordCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  errorCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F44336',
  },
  controlsContainer: {
    alignItems: 'center',
  },
  parentNote: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#F0F0F0',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginBottom: 15,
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
    borderColor: '#E91E63',
  },
  errorControls: {
    alignItems: 'center',
  },
  errorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  errorButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  errorButton: {
    backgroundColor: '#FF9800',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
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
  resultEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 10,
  },
  storyTitleResult: {
    fontSize: 18,
    color: '#333',
    marginBottom: 20,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  metric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  encouragementText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 10,
  },
  nextStoryText: {
    fontSize: 14,
    color: '#666',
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
    color: '#E91E63',
    marginBottom: 15,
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
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  wcpmText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: '#666',
  },
  avgResult: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  avgLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
  },
  avgWCPM: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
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
    backgroundColor: '#E91E63',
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