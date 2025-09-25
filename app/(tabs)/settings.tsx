import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Volume2, VolumeX, RotateCcw, Download, Share, CircleHelp as HelpCircle, Shield } from 'lucide-react-native';

export default function SettingsScreen() {
  const [childName, setChildName] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const profileData = await AsyncStorage.getItem('childProfile');
      if (profileData) {
        const parsedProfile = JSON.parse(profileData);
        setProfile(parsedProfile);
        setChildName(parsedProfile.name);
      }

      const audioSetting = await AsyncStorage.getItem('audioEnabled');
      if (audioSetting !== null) {
        setSoundEnabled(JSON.parse(audioSetting));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const toggleSound = async () => {
    const newSoundState = !soundEnabled;
    setSoundEnabled(newSoundState);
    try {
      await AsyncStorage.setItem('audioEnabled', JSON.stringify(newSoundState));
    } catch (error) {
      console.error('Error saving sound setting:', error);
    }
  };

  const resetProgress = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to delete all game progress? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['gameProgress', 'assessmentResults']);
              Alert.alert('Success', 'Progress has been reset successfully.');
            } catch (error) {
              console.error('Error resetting progress:', error);
              Alert.alert('Error', 'Failed to reset progress. Please try again.');
            }
          },
        },
      ]
    );
  };

  const exportData = () => {
    Alert.alert(
      'Export Data',
      'This feature allows you to export your child\'s assessment results for sharing with teachers or professionals.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => console.log('Export functionality would be implemented') },
      ]
    );
  };

  const shareApp = () => {
    Alert.alert(
      'Share App',
      'Help other parents discover this literacy screening tool!',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share', onPress: () => console.log('Share functionality would be implemented') },
      ]
    );
  };

  const showHelp = () => {
    Alert.alert(
      'Help & Support',
      'For questions about the assessment results or technical support, please contact our team at support@example.com',
      [{ text: 'OK' }]
    );
  };

  const showPrivacy = () => {
    Alert.alert(
      'Privacy Policy',
      'Your child\'s data is stored locally on your device by default. We do not collect or share personal information without your explicit consent.',
      [{ text: 'OK' }]
    );
  };

  return (
    <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Customize your experience</Text>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#4A90E2' }]}>
                  <User size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Child Profile</Text>
                  <Text style={styles.settingSubtitle}>
                    {childName || 'No profile set'}
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <TouchableOpacity style={styles.settingCard} onPress={toggleSound}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#4CAF50' }]}>
                  {soundEnabled ? (
                    <Volume2 size={20} color="#FFFFFF" />
                  ) : (
                    <VolumeX size={20} color="#FFFFFF" />
                  )}
                </View>
                <View>
                  <Text style={styles.settingTitle}>Sound & Speech</Text>
                  <Text style={styles.settingSubtitle}>
                    {soundEnabled ? 'Enabled' : 'Disabled'}
                  </Text>
                </View>
              </View>
              <View style={[
                styles.toggle,
                soundEnabled ? styles.toggleOn : styles.toggleOff
              ]}>
                <View style={[
                  styles.toggleThumb,
                  soundEnabled ? styles.thumbOn : styles.thumbOff
                ]} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <TouchableOpacity style={styles.settingCard} onPress={exportData}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#2196F3' }]}>
                  <Download size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Export Results</Text>
                  <Text style={styles.settingSubtitle}>
                    Save assessment data to share
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingCard} onPress={resetProgress}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#FF9800' }]}>
                  <RotateCcw size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Reset Progress</Text>
                  <Text style={styles.settingSubtitle}>
                    Clear all game data
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.settingCard} onPress={shareApp}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#E91E63' }]}>
                  <Share size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Share App</Text>
                  <Text style={styles.settingSubtitle}>
                    Tell others about this tool
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingCard} onPress={showHelp}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#9C27B0' }]}>
                  <HelpCircle size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Help & Support</Text>
                  <Text style={styles.settingSubtitle}>
                    Get assistance
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingCard} onPress={showPrivacy}>
            <View style={styles.settingContent}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#607D8B' }]}>
                  <Shield size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Privacy Policy</Text>
                  <Text style={styles.settingSubtitle}>
                    How we protect your data
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>Dyslexia Screener v1.0.0</Text>
          <Text style={styles.appDescription}>
            Research-based literacy assessment for early identification of reading difficulties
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
  },
  section: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginLeft: 4,
  },
  settingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: '#999',
    fontWeight: '300',
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleOn: {
    backgroundColor: '#4CAF50',
  },
  toggleOff: {
    backgroundColor: '#E0E0E0',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  thumbOn: {
    alignSelf: 'flex-end',
  },
  thumbOff: {
    alignSelf: 'flex-start',
  },
  appInfo: {
    alignItems: 'center',
    padding: 40,
    paddingBottom: 60,
  },
  appVersion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});