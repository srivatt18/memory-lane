import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import BottomNav from './bottomNav';
import { useAuth } from '@/context/AuthContext';
import { UserProfile } from '@/types/auth';
import { cancelDailyReminder, scheduleDailyReminder } from '@/lib/dailyReminder';

const AGE_RANGES = ['Under 30', '30 - 49', '50 - 70', '70+', 'Prefer not to say'];
const AUDIO_GENRES = ['Classical Music', 'Ambient Noise', 'Ocean Waves', 'Lo-Fi Music', 'Binaural Beats', 'Nature Sounds'];
const BRAIN_GAMES = ['Sudoku', 'Crossword', 'Logic Puzzles', 'Memorization', 'Pattern Match', 'Vocabulary'];

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

function RatingField({
  label,
  field,
  formData,
  setFormData,
}: {
  label: string;
  field: 'cognitiveWellnessRating' | 'stressRating' | 'responsibilityRating';
  formData: UserProfile;
  setFormData: React.Dispatch<React.SetStateAction<UserProfile>>;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.prompt}>{label}</Text>
      <View style={styles.ratingGrid}>
        {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => {
          const selected = formData[field] === value;
          return (
            <TouchableOpacity
              key={value}
              style={[styles.ratingPill, selected && styles.selectedPill]}
              onPress={() => setFormData((current) => ({ ...current, [field]: value }))}
            >
              <Text style={[styles.pillText, selected && styles.selectedPillText]}>{value}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function ProfilePage() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, isLoading: authLoading } = useAuth();
  const [formData, setFormData] = useState<UserProfile>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const timeout = setTimeout(() => {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
        ageRange: profile.ageRange || 'Prefer not to say',
        cognitiveWellnessRating: profile.cognitiveWellnessRating ?? 5,
        stressRating: profile.stressRating ?? 5,
        responsibilityRating: profile.responsibilityRating ?? 5,
        audioGenres: profile.audioGenres ?? [],
        brainGames: profile.brainGames ?? [],
        notificationsEnabled: profile.notificationsEnabled ?? false,
        reminderHour: profile.reminderHour || '08',
        reminderMinute: profile.reminderMinute || '00',
        reminderPeriod: profile.reminderPeriod || 'AM',
      });
    }, 0);
    return () => clearTimeout(timeout);
  }, [profile]);

  function toggleItem(field: 'audioGenres' | 'brainGames', value: string) {
    setFormData((current) => {
      const selected = current[field] ?? [];
      return {
        ...current,
        [field]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
      };
    });
  }

  function normalizeTime() {
    const hourNumber = Number.parseInt(formData.reminderHour || '8', 10);
    const minuteNumber = Number.parseInt(formData.reminderMinute || '0', 10);
    if (hourNumber < 1 || hourNumber > 12 || minuteNumber < 0 || minuteNumber > 59) {
      showAlert('Invalid reminder time', 'Enter an hour from 1 to 12 and a minute from 00 to 59.');
      return null;
    }
    return {
      reminderHour: String(hourNumber).padStart(2, '0'),
      reminderMinute: String(minuteNumber).padStart(2, '0'),
      reminderPeriod: formData.reminderPeriod || 'AM',
    };
  }

  async function handleSave() {
    const time = normalizeTime();
    if (!time) return;
    if (!formData.fullName?.trim()) {
      showAlert('Required', 'Please enter your full name.');
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await updateProfile({
        ...formData,
        fullName: formData.fullName.trim(),
        ageRange: formData.ageRange || 'Prefer not to say',
        cognitiveWellnessRating: formData.cognitiveWellnessRating ?? 5,
        stressRating: formData.stressRating ?? 5,
        responsibilityRating: formData.responsibilityRating ?? 5,
        audioGenres: formData.audioGenres ?? [],
        brainGames: formData.brainGames ?? [],
        ...time,
      });

      if (error) {
        showAlert('Could not save', error.message);
        return;
      }

      const reminderUpdated = formData.notificationsEnabled
        ? await scheduleDailyReminder(time.reminderHour, time.reminderMinute, time.reminderPeriod)
        : await cancelDailyReminder();

      if (!reminderUpdated) {
        showAlert(
          'Profile saved',
          Platform.OS === 'web'
            ? 'Your settings are saved. Daily reminders are available in the iOS and Android apps.'
            : 'Your settings are saved, but the reminder could not be scheduled. Allow notifications for Memory Lane in your device settings and try again.'
        );
        return;
      }

      showAlert('Profile saved', 'Your profile and reminder preferences have been updated.');
    } catch (error) {
      showAlert('Could not save', error instanceof Error ? error.message : 'An unexpected error occurred.');
    } finally {
      setIsSaving(false);
    }
  }

  if (authLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#789662" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 20) + 80 }]}>
        <View style={styles.headerCard}>
          <LinearGradient colors={['#EAE6DF', '#DFE6D5', '#CCD9BF', '#ADC09D', '#9BB18A']} style={StyleSheet.absoluteFill} />
          <View style={[styles.headerContent, { paddingTop: Math.max(insets.top, 10) + 20 }]}>
            <Text style={styles.greetingTitle}>Profile</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput
            style={styles.textInput}
            value={formData.fullName || ''}
            onChangeText={(fullName) => setFormData((current) => ({ ...current, fullName }))}
            placeholder="Full name"
          />
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput style={[styles.textInput, styles.readOnlyInput]} value={formData.email || ''} editable={false} />

          <Text style={styles.fieldLabel}>Age Range</Text>
          <View style={styles.optionGrid}>
            {AGE_RANGES.map((ageRange) => {
              const selected = formData.ageRange === ageRange;
              return (
                <TouchableOpacity key={ageRange} style={[styles.optionPill, selected && styles.selectedPill]} onPress={() => setFormData((current) => ({ ...current, ageRange }))}>
                  <Text style={[styles.pillText, selected && styles.selectedPillText]}>{ageRange}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <RatingField label="Cognitive wellness experience" field="cognitiveWellnessRating" formData={formData} setFormData={setFormData} />
        <RatingField label="Stress level" field="stressRating" formData={formData} setFormData={setFormData} />
        <RatingField label="Work or responsibility level" field="responsibilityRating" formData={formData} setFormData={setFormData} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Relaxation Audio</Text>
          <View style={styles.optionGrid}>
            {AUDIO_GENRES.map((genre) => {
              const selected = formData.audioGenres?.includes(genre);
              return (
                <TouchableOpacity key={genre} style={[styles.optionPill, selected && styles.selectedPill]} onPress={() => toggleItem('audioGenres', genre)}>
                  <Text style={[styles.pillText, selected && styles.selectedPillText]}>{genre}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Brain Games</Text>
          <View style={styles.optionGrid}>
            {BRAIN_GAMES.map((game) => {
              const selected = formData.brainGames?.includes(game);
              return (
                <TouchableOpacity key={game} style={[styles.optionPill, selected && styles.selectedPill]} onPress={() => toggleItem('brainGames', game)}>
                  <Text style={[styles.pillText, selected && styles.selectedPillText]}>{game}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.notificationRow}>
            <Text style={styles.sectionTitle}>Daily reminders</Text>
            <Switch
              trackColor={{ false: '#767577', true: '#0e59db' }}
              thumbColor="#eef0ed"
              onValueChange={(notificationsEnabled) => setFormData((current) => ({ ...current, notificationsEnabled }))}
              value={formData.notificationsEnabled ?? false}
            />
          </View>
          {formData.notificationsEnabled && (
            <View style={styles.timePickerContainer}>
              <TextInput
                style={styles.timeInput}
                value={formData.reminderHour || '08'}
                onChangeText={(reminderHour) => setFormData((current) => ({ ...current, reminderHour: reminderHour.replace(/\D/g, '').slice(0, 2) }))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="08"
                placeholderTextColor="#99A294"
              />
              <Text style={styles.colonSeparator}>:</Text>
              <TextInput
                style={styles.timeInput}
                value={formData.reminderMinute || '00'}
                onChangeText={(reminderMinute) => setFormData((current) => ({ ...current, reminderMinute: reminderMinute.replace(/\D/g, '').slice(0, 2) }))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="00"
                placeholderTextColor="#99A294"
              />
              <TouchableOpacity
                style={styles.periodPill}
                onPress={() => setFormData((current) => ({
                  ...current,
                  reminderPeriod: current.reminderPeriod === 'AM' ? 'PM' : 'AM',
                }))}
                activeOpacity={0.8}
              >
                <Text style={styles.periodText}>{formData.reminderPeriod || 'AM'}</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.summaryText}>
            {formData.notificationsEnabled
              ? `Reminder: ${formData.reminderHour || '08'}:${formData.reminderMinute || '00'} ${formData.reminderPeriod || 'AM'}`
              : 'Reminder: Disabled'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
          activeOpacity={0.85}
        >
          {isSaving
            ? <ActivityIndicator color="#FFFFFF" />
            : <Text style={styles.saveButtonText}>Save Changes</Text>}
        </TouchableOpacity>
      </ScrollView>
      <BottomNav currentTab="profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EAE6DF' },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAE6DF' },
  scrollContent: { flexGrow: 1 },
  headerCard: { position: 'relative', overflow: 'hidden', borderBottomLeftRadius: 36, borderBottomRightRadius: 36, minHeight: 150, backgroundColor: '#CCD9BF' },
  headerContent: { paddingHorizontal: 24 },
  greetingTitle: { fontSize: 40, fontWeight: '300', color: '#2D3B24' },
  section: { marginHorizontal: 18, marginTop: 18, padding: 16, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.88)' },
  fieldBlock: { marginHorizontal: 18, marginTop: 18 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#2E3D27', marginBottom: 12 },
  fieldLabel: { fontSize: 15, fontWeight: '600', color: '#4A5941', marginTop: 8, marginBottom: 6 },
  prompt: { fontSize: 17, fontWeight: '600', color: '#2E3D27', marginBottom: 10 },
  textInput: { height: 48, borderRadius: 24, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DFE5D8', paddingHorizontal: 16, color: '#314128', fontSize: 16 },
  readOnlyInput: { color: '#7A8474', backgroundColor: '#F1F2EE' },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ratingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  optionPill: { minHeight: 42, borderRadius: 21, borderWidth: 1, borderColor: '#D5DECC', backgroundColor: '#FFFFFF', paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' },
  ratingPill: { width: 48, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#D5DECC', backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' },
  selectedPill: { backgroundColor: '#87A46E', borderColor: '#87A46E' },
  pillText: { color: '#314128', fontSize: 14, fontWeight: '600' },
  selectedPillText: { color: '#FFFFFF' },
  notificationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timePickerContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 },
  timeInput: { width: 66, height: 48, borderRadius: 24, backgroundColor: '#FFFFFF', textAlign: 'center', fontSize: 17, fontWeight: '600', color: '#314128', borderWidth: 1, borderColor: '#DFE5D8' },
  colonSeparator: { fontSize: 22, fontWeight: '700', color: '#314128' },
  periodPill: { width: 66, height: 48, borderRadius: 24, backgroundColor: '#87A46E', justifyContent: 'center', alignItems: 'center' },
  periodText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  summaryText: { textAlign: 'center', marginTop: 14, color: '#5D6A54', fontSize: 15, fontWeight: '600' },
  saveButton: { height: 52, marginHorizontal: 18, marginTop: 24, borderRadius: 26, backgroundColor: '#536D45', justifyContent: 'center', alignItems: 'center' },
  buttonDisabled: { opacity: 0.65 },
  saveButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
