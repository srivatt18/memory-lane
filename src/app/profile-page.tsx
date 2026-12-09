import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput
} from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import BottomNav from './bottomNav';
import { OnboardingData } from '@/types/auth';
import { useAuth } from '@/context/AuthContext';

export default function MusicSelectionScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();
  const [formData, setFormData] = useState<OnboardingData>({
      fullName: profile?.fullName || '',
      email: profile?.email || '',
      password: profile?.password || '',
      ageRange: profile?.ageRange || '50 - 70',
      cognitiveWellnessRating: profile?.cognitiveWellnessRating ?? 5,
      stressRating: profile?.stressRating ?? 7,
      responsibilityRating: profile?.responsibilityRating ?? 8,
      audioGenres: profile?.audioGenres ?? [],
      brainGames: profile?.brainGames ?? [],
      notificationsEnabled: profile?.notificationsEnabled ?? false,
      reminderHour: profile?.reminderHour || '08',
      reminderMinute: profile?.reminderMinute || '40',
      reminderPeriod: profile?.reminderPeriod || 'PM',
  });
  const notificationsToggle = () => setFormData((p) => ({ ...p, notificationsEnabled: !p.notificationsEnabled }));

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <LinearGradient
            colors={['#EAE6DF', '#DFE6D5', '#CCD9BF', '#ADC09D', '#9BB18A']}
            locations={[0, 0.35, 0.65, 0.85, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View style={[styles.headerContent, { paddingTop: Math.max(insets.top, 10) + 20 }]}>
            <View style={styles.headerTopRow}>
                <View style={styles.titleContainer}>
                    <Text style={styles.greetingTitle}>Profile</Text>
                </View>
            </View>
          </View>
        </View>
        {/*TODO: Add fields for other parts of profile to update */}
        <View style={styles.container}>
          <Text style={styles.prompt}>Would you like to receive meditation notifications?</Text>
          <Switch
            trackColor={{ false: '#767577', true: '#0e59db' }}
            thumbColor='#eef0ed'
            ios_backgroundColor='#3e3e3e'
            onValueChange={notificationsToggle}
            value={formData.notificationsEnabled}
          />
        </View>

        {formData.notificationsEnabled &&
        <View>
          <Text style={styles.prompt}>Set a time for your meditation notification</Text>
          <View style={styles.timePickerContainer}>
            {/* Hour */}
            <TextInput
              style={styles.timePillInput}
              value={formData.reminderHour}
              onChangeText={(val) =>
                setFormData((p) => ({ ...p, reminderHour: val.slice(0, 2) }))
              }
              keyboardType="number-pad"
              maxLength={2}
              placeholder="08"
              placeholderTextColor="#99A294"
            />
            <Text style={styles.colonSeparator}>:</Text>
            {/* Minute */}
            <TextInput
              style={styles.timePillInput}
              value={formData.reminderMinute}
              onChangeText={(val) =>
                setFormData((p) => ({ ...p, reminderMinute: val.slice(0, 2) }))
              }
              keyboardType="number-pad"
              maxLength={2}
              placeholder="40"
              placeholderTextColor="#99A294"
            />
            {/* AM / PM Toggle */}
            <TouchableOpacity
              style={styles.periodPill}
              onPress={() =>
                setFormData((p) => ({
                  ...p,
                  reminderPeriod: p.reminderPeriod === 'AM' ? 'PM' : 'AM',
                }))
              }
              activeOpacity={0.8}
            >
              <Text style={styles.periodText}>{formData.reminderPeriod}</Text>
            </TouchableOpacity>
          </View>
        </View>}
      {/*TODO: Add submission button and a handler above to submit updated data*/}
      </ScrollView>

      <BottomNav currentTab="profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#EAE6DF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  headerCard: {
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    minHeight: 190,
    backgroundColor: '#CCD9BF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerContent: {
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 5,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    paddingRight: 12,
  },
  greetingTitle: {
    fontSize: 40,
    fontWeight: '300',
    color: '#2D3B24',
    letterSpacing: 0.3,
  },
  greetingSubtitle: {
    fontSize: 18,
    lineHeight: 22,
    color: '#34452A',
    marginTop: 8,
    fontWeight: '400',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 20,
    paddingLeft: 5,
    paddingRight: 5
  },
  prompt: {
    fontSize: 17,
    fontWeight: '500',
    color: '#2E3D27',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  timePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 20,
  },
  timePillInput: {
    width: 66,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#314128',
    borderWidth: 1,
    borderColor: '#DFE5D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  colonSeparator: {
    fontSize: 22,
    fontWeight: '700',
    color: '#314128',
  },
  periodPill: {
    width: 66,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#87A46E',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  periodText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
