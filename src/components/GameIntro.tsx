import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingBackground } from '@/components/OnboardingBackground';
import BottomNav from '@/app/bottomNav';

interface GameIntroProps {
  title: string;
  instructions: string[];
  onPlay: () => void;
  onBack: () => void;
}

export function GameIntro({ title, instructions, onPlay, onBack }: GameIntroProps) {
  return (
    <OnboardingBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
              <Text style={styles.backArrow}>‹</Text>
              <Text style={styles.headerTitle}>Game Selection</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.gameTitle}>{title}</Text>

          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsHeading}>How to Play</Text>
            {instructions.map((line, index) => (
              <View key={index} style={styles.instructionRow}>
                <Text style={styles.instructionBullet}>{index + 1}.</Text>
                <Text style={styles.instructionText}>{line}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionsColumn}>
            <TouchableOpacity style={styles.primaryButton} onPress={onPlay} activeOpacity={0.85}>
              <Text style={styles.primaryButtonText}>Play</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
      <BottomNav currentTab="games" />
    </OnboardingBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    maxWidth: 340,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    transform: [{ translateY: 10 }],
  },
  backArrow: {
    fontSize: 36,
    color: '#34452C',
    lineHeight: 39,
    fontWeight: '300',
    includeFontPadding: false,
  },
  headerTitle: {
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '600',
    color: '#34452C',
    includeFontPadding: false,
  },
  gameTitle: {
    fontSize: 32,
    fontWeight: '600',
    color: '#2D3B24',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 24,
  },
  instructionsCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  instructionsHeading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#34452C',
    marginBottom: 4,
  },
  instructionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  instructionBullet: {
    fontSize: 17,
    fontWeight: '700',
    color: '#7D9A63',
  },
  instructionText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
    color: '#425338',
  },
  actionsColumn: {
    width: '100%',
    maxWidth: 340,
    marginTop: 32,
    gap: 14,
  },
  primaryButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#7D9A63',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});