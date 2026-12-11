import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, router } from 'expo-router';
import BottomNav from './bottomNav';

export default function MusicSelectionScreen() {
  const { selectedGenre } = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <TouchableOpacity
        onPress={() => router.push('/music-selection')}
        style={[styles.backButton, { marginTop: Math.max(insets.top, 10) + 10 }]}
        activeOpacity={0.7}
      >
        <Text style={styles.backArrow}>‹</Text>
        <Text style={styles.headerTitle}>Audio Selection</Text>
      </TouchableOpacity>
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
            
        
            <View style={[styles.headerContent, { paddingTop: Math.max(insets.top, 10) + 110 }]}>
                <View style={styles.headerTopRow}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.greetingTitle}>{selectedGenre} Meditation</Text>
                        <Text style={styles.greetingSubtitle}>Sit in a quiet place and relax.{'\n'}Press stop when you are done.</Text>
                    </View>
                </View>
            </View>
        </View>

        <TouchableOpacity 
                style={styles.startBtn} 
                activeOpacity={0.88}
                onPress={() => {
                    router.push({
                        pathname:'/meditation-session',
                        params: {selectedGenre: selectedGenre}
                    });
                }}>
            <Text style={styles.startBtnText}>Start</Text>
           </TouchableOpacity>
      </ScrollView>
      <BottomNav currentTab="relax" />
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
    minHeight: 350,
    backgroundColor: '#CCD9BF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    paddingBottom: 40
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
  backButton: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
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
  titleContainer: {
    flex: 1,
    paddingRight: 12,
  },
  greetingTitle: {
    fontSize: 40,
    fontWeight: '300',
    color: '#2D3B24',
    letterSpacing: 0.3,
    textAlign: 'center'
  },
  greetingSubtitle: {
    fontSize: 18,
    lineHeight: 22,
    color: '#34452A',
    marginTop: 8,
    fontWeight: '400',
    textAlign: 'center'
  },
  cardsContainer: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
    gap: 18,
    justifyContent: 'center',
  },
  startBtn: {
    height: 90,
    maxWidth: 300,
    borderRadius: 50,
    backgroundColor: '#7D9A63',
    justifyContent: 'center',
    margin: 50,
    marginTop: 80
  },
  startBtnText: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: '#FFFFFF',
  }

});