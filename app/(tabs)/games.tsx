import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface GameModule {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  estimatedTime: string;
  completed: boolean;
}

export default function GamesScreen() {
  const [games, setGames] = useState<GameModule[]>([
    {
      id: 'letter-safari',
      title: 'Letter Safari',
      description: 'Match letters with their sounds in a jungle adventure!',
      emoji: '🦁',
      color: '#4CAF50',
      estimatedTime: '2-3 min',
      completed: false,
    },
    {
      id: 'sound-detective',
      title: 'Sound Detective',
      description: 'Find rhyming words and solve sound mysteries!',
      emoji: '🕵️',
      color: '#9C27B0',
      estimatedTime: '3-4 min',
      completed: false,
    },
    {
      id: 'speedy-colors',
      title: 'Speedy Colors',
      description: 'Name colors, numbers, and objects as fast as you can!',
      emoji: '🏃‍♂️',
      color: '#FF9800',
      estimatedTime: '1-2 min',
      completed: false,
    },
    {
      id: 'alien-words',
      title: 'Alien Words',
      description: 'Help aliens understand Earth words and space words!',
      emoji: '👽',
      color: '#3F51B5',
      estimatedTime: '2-3 min',
      completed: false,
    },
    {
      id: 'story-sprint',
      title: 'Story Sprint',
      description: 'Race through exciting stories and read aloud!',
      emoji: '📚',
      color: '#E91E63',
      estimatedTime: '3-4 min',
      completed: false,
    },
    {
      id: 'story-explorer',
      title: 'Story Explorer',
      description: 'Listen to stories and answer fun questions!',
      emoji: '🦉',
      color: '#00BCD4',
      estimatedTime: '2-3 min',
      completed: false,
    },
    {
      id: 'memory-echo',
      title: 'Memory Echo',
      description: 'Remember and repeat sequences like an echo!',
      emoji: '🧠',
      color: '#607D8B',
      estimatedTime: '2-3 min',
      completed: false,
    },
  ]);

  const router = useRouter();
  const [scaleAnims] = useState(games.map(() => new Animated.Value(1)));

  useEffect(() => {
    loadGameProgress();
  }, []);

  const loadGameProgress = async () => {
    try {
      const progress = await AsyncStorage.getItem('gameProgress');
      if (progress) {
        const progressData = JSON.parse(progress);
        setGames(prev => prev.map(game => ({
          ...game,
          completed: progressData[game.id]?.completed || false,
        })));
      }
    } catch (error) {
      console.error('Error loading game progress:', error);
    }
  };

  const startGame = (gameId: string) => {
    const index = games.findIndex(g => g.id === gameId);
    Animated.sequence([
      Animated.timing(scaleAnims[index], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnims[index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push(`/game/${gameId}`);
    });
  };

  const completedCount = games.filter(game => game.completed).length;
  const progressPercentage = (completedCount / games.length) * 100;

  return (
    <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Learning Games</Text>
          <Text style={styles.subtitle}>Complete all 7 games for your literacy check-up!</Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {completedCount} of {games.length} completed
            </Text>
          </View>
        </View>

        <View style={styles.gamesContainer}>
          {games.map((game, index) => (
            <Animated.View
              key={game.id}
              style={[
                styles.gameCard,
                { transform: [{ scale: scaleAnims[index] }] },
                game.completed && styles.completedCard
              ]}
            >
              <TouchableOpacity
                style={styles.gameCardContent}
                onPress={() => startGame(game.id)}
                activeOpacity={0.7}
              >
                <View style={styles.gameHeader}>
                  <View style={[styles.emojiContainer, { backgroundColor: game.color }]}>
                    <Text style={styles.emoji}>{game.emoji}</Text>
                  </View>
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameTitle}>{game.title}</Text>
                    <Text style={styles.estimatedTime}>{game.estimatedTime}</Text>
                  </View>
                  {game.completed && (
                    <View style={styles.completedBadge}>
                      <Text style={styles.completedBadgeText}>✓</Text>
                    </View>
                  )}
                </View>
                
                <Text style={styles.gameDescription}>{game.description}</Text>
                
                <View style={styles.gameFooter}>
                  <TouchableOpacity
                    style={[
                      styles.playButton,
                      { backgroundColor: game.color },
                      game.completed && styles.completedButton
                    ]}
                    onPress={() => startGame(game.id)}
                  >
                    <Text style={styles.playButtonText}>
                      {game.completed ? 'Play Again' : 'Start Game'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <View style={styles.tipContainer}>
          <Text style={styles.tipTitle}>💡 Parent Tip</Text>
          <Text style={styles.tipText}>
            Sit with your child during the games. Your encouragement helps them feel confident and do their best!
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A90E2',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  progressContainer: {
    marginTop: 20,
    alignItems: 'center',
    width: '100%',
  },
  progressBar: {
    width: '80%',
    height: 8,
    backgroundColor: '#E9ECEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontWeight: '500',
  },
  gamesContainer: {
    padding: 20,
    paddingTop: 0,
    gap: 16,
  },
  gameCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  completedCard: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  gameCardContent: {
    padding: 20,
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emojiContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  emoji: {
    fontSize: 24,
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  estimatedTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  completedBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  gameDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  gameFooter: {
    alignItems: 'flex-end',
  },
  playButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
    minWidth: 100,
  },
  completedButton: {
    opacity: 0.8,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  tipContainer: {
    margin: 20,
    backgroundColor: '#E3F2FD',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
});