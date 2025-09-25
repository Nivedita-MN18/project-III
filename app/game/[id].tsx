import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Star, Play } from 'lucide-react-native';

// Game component imports
import LetterSafariGame from '@/components/games/LetterSafariGame';
import SoundDetectiveGame from '@/components/games/SoundDetectiveGame';
import SpeedyColorsGame from '@/components/games/SpeedyColorsGame';
import AlienWordsGame from '@/components/games/AlienWordsGame';
import StorySprintGame from '@/components/games/StorySprintGame';
import StoryExplorerGame from '@/components/games/StoryExplorerGame';
import MemoryEchoGame from '@/components/games/MemoryEchoGame';

const gameComponents = {
  'letter-safari': LetterSafariGame,
  'sound-detective': SoundDetectiveGame,
  'speedy-colors': SpeedyColorsGame,
  'alien-words': AlienWordsGame,
  'story-sprint': StorySprintGame,
  'story-explorer': StoryExplorerGame,
  'memory-echo': MemoryEchoGame,
};

const gameInfo = {
  'letter-safari': {
    title: 'Letter Safari',
    emoji: '🦁',
    description: 'Help jungle animals by matching letters with their sounds!',
    instructions: 'Listen to the sound and tap the correct letter, or see a letter and tap its sound.',
    color: '#4CAF50',
  },
  'sound-detective': {
    title: 'Sound Detective',
    emoji: '🕵️',
    description: 'Solve sound mysteries by finding rhyming words and matching sounds!',
    instructions: 'Find words that rhyme or start with the same sound as the detective shows you.',
    color: '#9C27B0',
  },
  'speedy-colors': {
    title: 'Speedy Colors',
    emoji: '🏃‍♂️',
    description: 'Race against time to name colors, numbers, and objects!',
    instructions: 'Say the names of items as fast as you can. A parent will help track your speed.',
    color: '#FF9800',
  },
  'alien-words': {
    title: 'Alien Words',
    emoji: '👽',
    description: 'Help friendly aliens understand Earth words and space words!',
    instructions: 'Read real words and made-up alien words aloud. Don\'t worry if alien words sound funny!',
    color: '#3F51B5',
  },
  'story-sprint': {
    title: 'Story Sprint',
    emoji: '📚',
    description: 'Race through exciting short stories by reading them aloud!',
    instructions: 'Read the story as quickly and accurately as you can. Take your time with tricky words.',
    color: '#E91E63',
  },
  'story-explorer': {
    title: 'Story Explorer',
    emoji: '🦉',
    description: 'Listen to stories and answer questions about what you heard!',
    instructions: 'Listen carefully to the wise owl\'s story, then answer questions about it.',
    color: '#00BCD4',
  },
  'memory-echo': {
    title: 'Memory Echo',
    emoji: '🧠',
    description: 'Test your memory by repeating sequences like an echo!',
    instructions: 'Listen to sequences of words or numbers, then repeat them back in order.',
    color: '#607D8B',
  },
};

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [gameStarted, setGameStarted] = useState(false);

  const gameId = id as keyof typeof gameComponents;
  const GameComponent = gameComponents[gameId];
  const info = gameInfo[gameId];

  if (!GameComponent || !info) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Game not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const startGame = () => {
    setGameStarted(true);
  };

  const goBack = () => {
    router.back();
  };

  if (!gameStarted) {
    return (
      <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.headerButton} onPress={goBack}>
            <ArrowLeft size={24} color="#4A90E2" />
            <Text style={styles.headerButtonText}>Back to Games</Text>
          </TouchableOpacity>

          <View style={styles.gameIntro}>
            <View style={[styles.emojiContainer, { backgroundColor: info.color }]}>
              <Text style={styles.emoji}>{info.emoji}</Text>
            </View>

            <Text style={styles.gameTitle}>{info.title}</Text>
            <Text style={styles.gameDescription}>{info.description}</Text>

            <View style={styles.instructionsCard}>
              <Text style={styles.instructionsTitle}>How to Play:</Text>
              <Text style={styles.instructionsText}>{info.instructions}</Text>
            </View>

            <View style={styles.tipsCard}>
              <Text style={styles.tipsTitle}>🎯 Tips for Success:</Text>
              <View style={styles.tipsList}>
                <Text style={styles.tipItem}>• Take your time - there's no rush!</Text>
                <Text style={styles.tipItem}>• Ask for help if you need it</Text>
                <Text style={styles.tipItem}>• Remember, this is just for fun!</Text>
                <Text style={styles.tipItem}>• Do your best and celebrate trying</Text>
              </View>
            </View>

            <TouchableOpacity style={[styles.startButton, { backgroundColor: info.color }]} onPress={startGame}>
              <Play size={24} color="#FFFFFF" />
              <Text style={styles.startButtonText}>Start Playing!</Text>
              <Star size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.gameContainer}>
      <GameComponent onComplete={() => router.back()} />
    </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginBottom: 10,
  },
  headerButtonText: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
    marginLeft: 8,
  },
  gameIntro: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 0,
  },
  emojiContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  emoji: {
    fontSize: 48,
  },
  gameTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  gameDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  instructionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 10,
  },
  instructionsText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  tipsCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    width: '100%',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 12,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    fontSize: 14,
    color: '#2E7D32',
    lineHeight: 20,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    gap: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  gameContainer: {
    flex: 1,
  },
});