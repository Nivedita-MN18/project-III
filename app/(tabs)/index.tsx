import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Star, Play, User } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ChildProfile {
  name: string;
  age: number;
  grade: string;
  createdDate: string;
}

export default function HomeScreen() {
  const [profile, setProfile] = useState<ChildProfile | null>(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('6');
  const router = useRouter();
  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    loadProfile();
    startPulseAnimation();
  }, []);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const loadProfile = async () => {
    try {
      const profileData = await AsyncStorage.getItem('childProfile');
      if (profileData) {
        setProfile(JSON.parse(profileData));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    if (name.trim()) {
      const newProfile: ChildProfile = {
        name: name.trim(),
        age: parseInt(age),
        grade: 'Grade 1',
        createdDate: new Date().toISOString(),
      };
      
      try {
        await AsyncStorage.setItem('childProfile', JSON.stringify(newProfile));
        setProfile(newProfile);
        setShowProfileForm(false);
      } catch (error) {
        console.error('Error saving profile:', error);
      }
    }
  };

  const startAssessment = () => {
    router.push('/games');
  };

  if (showProfileForm || !profile) {
    return (
      <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
        <ScrollView contentContainerStyle={styles.formContainer}>
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeTitle}>Welcome to Letter Safari!</Text>
            <Text style={styles.welcomeSubtitle}>
              Let's create your child's profile to get started with fun literacy games.
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Child's Name</Text>
              <TouchableOpacity style={styles.input}>
                <Text style={styles.inputText}>{name || 'Tap to enter name'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Age</Text>
              <View style={styles.ageSelector}>
                {['5', '6', '7', '8'].map((ageOption) => (
                  <TouchableOpacity
                    key={ageOption}
                    style={[
                      styles.ageButton,
                      age === ageOption && styles.selectedAge
                    ]}
                    onPress={() => setAge(ageOption)}
                  >
                    <Text style={[
                      styles.ageText,
                      age === ageOption && styles.selectedAgeText
                    ]}>
                      {ageOption}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
              <Text style={styles.saveButtonText}>Create Profile</Text>
            </TouchableOpacity>

            <View style={styles.disclaimerCard}>
              <Text style={styles.disclaimerTitle}>Important Note</Text>
              <Text style={styles.disclaimerText}>
                This app helps identify early literacy patterns. It does not diagnose dyslexia. 
                Results should be discussed with educational professionals.
              </Text>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#4A90E2', '#87CEEB']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {profile.name}! 🌟</Text>
          <Text style={styles.subtitle}>Ready for some learning adventures?</Text>
        </View>

        <Animated.View style={[styles.mainCard, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              <Play size={48} color="#FFFFFF" />
            </View>
            <Text style={styles.cardTitle}>Start Assessment</Text>
            <Text style={styles.cardDescription}>
              Play 7 fun games to check your reading skills!
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startAssessment}>
              <Text style={styles.startButtonText}>Let's Play!</Text>
              <Star size={20} color="#4A90E2" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>What You'll Do Today:</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🦁</Text>
              <Text style={styles.featureText}>Letter Safari - Match sounds with letters</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🕵️</Text>
              <Text style={styles.featureText}>Sound Detective - Find rhyming words</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🚀</Text>
              <Text style={styles.featureText}>Alien Words - Read mysterious words</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>📚</Text>
              <Text style={styles.featureText}>Story Sprint - Read exciting stories</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => setShowProfileForm(true)}
        >
          <User size={20} color="#4A90E2" />
          <Text style={styles.profileButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  formContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A90E2',
    textAlign: 'center',
    marginBottom: 10,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  formGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E9ECEF',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  ageSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  ageButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E9ECEF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedAge: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  ageText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  selectedAgeText: {
    color: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  disclaimerCard: {
    backgroundColor: '#FFF3CD',
    borderRadius: 16,
    padding: 20,
    marginTop: 30,
    borderWidth: 1,
    borderColor: '#FFE69C',
  },
  disclaimerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 5,
    opacity: 0.9,
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardContent: {
    padding: 30,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  cardDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  startButton: {
    backgroundColor: '#FFD93D',
    borderRadius: 16,
    paddingHorizontal: 30,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  startButtonText: {
    color: '#4A90E2',
    fontSize: 18,
    fontWeight: '600',
  },
  featuresContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 25,
    marginBottom: 20,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  featureText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 15,
    marginTop: 10,
  },
  profileButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});