import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TriangleAlert as AlertTriangle, CircleCheck as CheckCircle, Clock, TrendingUp, User } from 'lucide-react-native';

interface AssessmentResult {
  gameId: string;
  gameName: string;
  score: number;
  maxScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  completedDate: string;
  details: string;
}

interface RiskAssessment {
  overallRisk: 'low' | 'moderate' | 'high';
  completedGames: number;
  totalGames: number;
  recommendations: string[];
  strengths: string[];
  concerns: string[];
}

export default function ProgressScreen() {
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const [childName, setChildName] = useState('');

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    try {
      // Load child profile
      const profileData = await AsyncStorage.getItem('childProfile');
      if (profileData) {
        const profile = JSON.parse(profileData);
        setChildName(profile.name);
      }

      // Load assessment results
      const resultsData = await AsyncStorage.getItem('assessmentResults');
      if (resultsData) {
        const parsedResults = JSON.parse(resultsData);
        setResults(parsedResults);
        generateRiskAssessment(parsedResults);
      } else {
        // Generate sample data for demonstration
        generateSampleData();
      }
    } catch (error) {
      console.error('Error loading progress data:', error);
      generateSampleData();
    }
  };

  const generateSampleData = () => {
    const sampleResults: AssessmentResult[] = [
      {
        gameId: 'letter-safari',
        gameName: 'Letter Safari',
        score: 22,
        maxScore: 26,
        riskLevel: 'low',
        completedDate: new Date().toISOString(),
        details: 'Strong letter-sound knowledge'
      },
      {
        gameId: 'sound-detective',
        gameName: 'Sound Detective',
        score: 18,
        maxScore: 30,
        riskLevel: 'moderate',
        completedDate: new Date().toISOString(),
        details: 'Some difficulty with phonological awareness'
      },
      {
        gameId: 'speedy-colors',
        gameName: 'Speedy Colors',
        score: 15,
        maxScore: 20,
        riskLevel: 'high',
        completedDate: new Date().toISOString(),
        details: 'Slower rapid naming speed'
      },
    ];
    
    setResults(sampleResults);
    generateRiskAssessment(sampleResults);
  };

  const generateRiskAssessment = (results: AssessmentResult[]) => {
    const highRiskCount = results.filter(r => r.riskLevel === 'high').length;
    const moderateRiskCount = results.filter(r => r.riskLevel === 'moderate').length;
    
    let overallRisk: 'low' | 'moderate' | 'high' = 'low';
    if (highRiskCount >= 2 || (highRiskCount >= 1 && moderateRiskCount >= 2)) {
      overallRisk = 'high';
    } else if (highRiskCount >= 1 || moderateRiskCount >= 2) {
      overallRisk = 'moderate';
    }

    const strengths: string[] = [];
    const concerns: string[] = [];
    
    results.forEach(result => {
      if (result.riskLevel === 'low') {
        strengths.push(result.gameName);
      } else if (result.riskLevel === 'high') {
        concerns.push(result.gameName);
      }
    });

    const recommendations = generateRecommendations(overallRisk, concerns);

    setAssessment({
      overallRisk,
      completedGames: results.length,
      totalGames: 7,
      recommendations,
      strengths,
      concerns,
    });
  };

  const generateRecommendations = (riskLevel: string, concerns: string[]): string[] => {
    const base = [
      'Continue regular reading practice at home',
      'Celebrate reading successes to build confidence',
      'Read together for 15-20 minutes daily',
    ];

    if (riskLevel === 'moderate') {
      return [
        ...base,
        'Consider additional phonics practice activities',
        'Monitor progress over the next few months',
        'Discuss results with your child\'s teacher',
      ];
    }

    if (riskLevel === 'high') {
      return [
        'Schedule a meeting with your child\'s teacher',
        'Consider requesting a comprehensive literacy evaluation',
        'Look into specialized reading support programs',
        'Practice specific skills identified as challenging',
        'Maintain positive and encouraging attitude',
        'Connect with school reading specialists',
      ];
    }

    return base;
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'high': return '#F44336';
      default: return '#666';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle size={24} color="#4CAF50" />;
      case 'moderate': return <Clock size={24} color="#FF9800" />;
      case 'high': return <AlertTriangle size={24} color="#F44336" />;
      default: return null;
    }
  };

  if (!assessment) {
    return (
      <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading progress...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#FFF8E7', '#F5F5F5']} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Progress Report</Text>
          <Text style={styles.subtitle}>
            {childName ? `${childName}'s` : 'Your child\'s'} literacy screening results
          </Text>
        </View>

        {/* Overall Assessment Card */}
        <View style={[styles.overallCard, { borderLeftColor: getRiskColor(assessment.overallRisk) }]}>
          <View style={styles.overallHeader}>
            {getRiskIcon(assessment.overallRisk)}
            <View style={styles.overallInfo}>
              <Text style={styles.overallTitle}>Overall Assessment</Text>
              <Text style={[styles.riskLevel, { color: getRiskColor(assessment.overallRisk) }]}>
                {assessment.overallRisk.toUpperCase()} RISK
              </Text>
            </View>
          </View>
          
          <Text style={styles.completionText}>
            Completed {assessment.completedGames} of {assessment.totalGames} assessments
          </Text>
          
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(assessment.completedGames / assessment.totalGames) * 100}%` }
              ]} 
            />
          </View>
        </View>

        {/* Individual Game Results */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Game Results</Text>
          {results.map((result, index) => (
            <View key={index} style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultTitle}>{result.gameName}</Text>
                <View style={[styles.riskBadge, { backgroundColor: getRiskColor(result.riskLevel) }]}>
                  <Text style={styles.riskBadgeText}>
                    {result.riskLevel.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.scoreContainer}>
                <Text style={styles.scoreText}>
                  Score: {result.score}/{result.maxScore} ({Math.round((result.score / result.maxScore) * 100)}%)
                </Text>
                <View style={styles.scoreBar}>
                  <View 
                    style={[
                      styles.scoreFill, 
                      { 
                        width: `${(result.score / result.maxScore) * 100}%`,
                        backgroundColor: getRiskColor(result.riskLevel)
                      }
                    ]} 
                  />
                </View>
              </View>
              
              <Text style={styles.resultDetails}>{result.details}</Text>
              
              <Text style={styles.resultDate}>
                Completed: {new Date(result.completedDate).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Strengths Section */}
        {assessment.strengths.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>✅ Strengths</Text>
            <View style={styles.strengthsCard}>
              {assessment.strengths.map((strength, index) => (
                <View key={index} style={styles.strengthItem}>
                  <CheckCircle size={16} color="#4CAF50" />
                  <Text style={styles.strengthText}>{strength}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Concerns Section */}
        {assessment.concerns.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>⚠️ Areas to Monitor</Text>
            <View style={styles.concernsCard}>
              {assessment.concerns.map((concern, index) => (
                <View key={index} style={styles.concernItem}>
                  <AlertTriangle size={16} color="#FF9800" />
                  <Text style={styles.concernText}>{concern}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recommendations */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>💡 Recommendations</Text>
          <View style={styles.recommendationsCard}>
            {assessment.recommendations.map((recommendation, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.recommendationText}>{recommendation}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>Important Note</Text>
          <Text style={styles.disclaimerText}>
            This screening provides early literacy indicators and does not diagnose dyslexia or learning disabilities. 
            Please discuss these results with your child's teacher or educational professional for comprehensive evaluation and support.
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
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
  overallCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  overallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  overallInfo: {
    marginLeft: 15,
    flex: 1,
  },
  overallTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  riskLevel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  completionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E9ECEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 4,
  },
  sectionContainer: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  riskBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scoreContainer: {
    marginBottom: 10,
  },
  scoreText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  scoreBar: {
    height: 6,
    backgroundColor: '#E9ECEF',
    borderRadius: 3,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 3,
  },
  resultDetails: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  resultDate: {
    fontSize: 12,
    color: '#999',
  },
  strengthsCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  strengthText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  concernsCard: {
    backgroundColor: '#FFF8E1',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  concernItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  concernText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  recommendationsCard: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#2196F3',
    marginRight: 8,
    marginTop: -2,
  },
  recommendationText: {
    fontSize: 14,
    color: '#1976D2',
    flex: 1,
    lineHeight: 20,
  },
  disclaimerCard: {
    backgroundColor: '#FFF3CD',
    margin: 20,
    padding: 16,
    borderRadius: 12,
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
});