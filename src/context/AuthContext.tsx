import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { OnboardingData, UserProfile } from '@/types/auth';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithOnboarding: (data: OnboardingData) => Promise<{ error: Error | null; needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_PROFILE_KEY = '@memory_lane_user_profile';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth session and listen for changes
  useEffect(() => {
    let mounted = true;

    async function initSession() {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error fetching session:', error.message);
        }
        if (mounted) {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          if (initialSession?.user) {
            await loadProfile(initialSession.user);
          }
        }
      } catch (e) {
        console.error('Failed to restore session:', e);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        await loadProfile(newSession.user);
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function loadProfile(currentUser: User) {
    try {
      // 1. First check local storage for instant retrieval
      const localData = await AsyncStorage.getItem(`${LOCAL_PROFILE_KEY}_${currentUser.id}`);
      if (localData) {
        setProfile(JSON.parse(localData));
      } else if (currentUser.user_metadata) {
        const metaProfile: UserProfile = {
          fullName: currentUser.user_metadata.full_name || '',
          email: currentUser.email || '',
          ageRange: currentUser.user_metadata.age_range || '',
          cognitiveWellnessRating: currentUser.user_metadata.cognitive_wellness_rating ?? 5,
          stressRating: currentUser.user_metadata.stress_rating ?? 5,
          responsibilityRating: currentUser.user_metadata.responsibility_rating ?? 5,
          audioGenres: currentUser.user_metadata.audio_genres || [],
          brainGames: currentUser.user_metadata.brain_games || [],
          notificationsEnabled: currentUser.user_metadata.notifications_enabled ?? false,
          reminderHour: currentUser.user_metadata.reminder_hour || '08',
          reminderMinute: currentUser.user_metadata.reminder_minute || '00',
          reminderPeriod: currentUser.user_metadata.reminder_period || 'AM',
        };
        setProfile(metaProfile);
      }

      // 2. Try fetching from Supabase table if it exists
      const { data: remoteData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (error) {
        console.warn('Could not fetch profile from Supabase:', error.message);
      } else if (remoteData) {
        const merged: UserProfile = {
          fullName: remoteData.full_name || currentUser.user_metadata?.full_name,
          email: currentUser.email || '',
          ageRange: remoteData.age_range || currentUser.user_metadata?.age_range,
          cognitiveWellnessRating: remoteData.cognitive_wellness_rating ?? currentUser.user_metadata?.cognitive_wellness_rating,
          stressRating: remoteData.stress_rating ?? currentUser.user_metadata?.stress_rating,
          responsibilityRating: remoteData.responsibility_rating ?? currentUser.user_metadata?.responsibility_rating,
          audioGenres: remoteData.audio_genres || currentUser.user_metadata?.audio_genres || [],
          brainGames: remoteData.brain_games || currentUser.user_metadata?.brain_games || [],
          notificationsEnabled: remoteData.notifications_enabled ?? currentUser.user_metadata?.notifications_enabled,
          reminderHour: remoteData.reminder_hour || currentUser.user_metadata?.reminder_hour,
          reminderMinute: remoteData.reminder_minute || currentUser.user_metadata?.reminder_minute,
          reminderPeriod: remoteData.reminder_period || currentUser.user_metadata?.reminder_period,
        };
        setProfile(merged);
        await AsyncStorage.setItem(`${LOCAL_PROFILE_KEY}_${currentUser.id}`, JSON.stringify(merged));
      }
    } catch (e) {
      console.warn('Could not load remote profile:', e);
    }
  }

  async function signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error };
      }

      if (data.user) {
        await loadProfile(data.user);
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  }

  async function signUpWithOnboarding(data: OnboardingData) {
    try {
      const safeData: OnboardingData = {
        ...data,
        fullName: data.fullName.trim(),
        ageRange: data.ageRange || 'Prefer not to say',
        cognitiveWellnessRating: data.cognitiveWellnessRating > 0 ? data.cognitiveWellnessRating : 5,
        stressRating: data.stressRating > 0 ? data.stressRating : 5,
        responsibilityRating: data.responsibilityRating > 0 ? data.responsibilityRating : 5,
        audioGenres: data.audioGenres ?? [],
        brainGames: data.brainGames ?? [],
      };
      const metadata = {
        full_name: safeData.fullName,
        age_range: safeData.ageRange,
        cognitive_wellness_rating: safeData.cognitiveWellnessRating,
        stress_rating: safeData.stressRating,
        responsibility_rating: safeData.responsibilityRating,
        audio_genres: safeData.audioGenres,
        brain_games: safeData.brainGames,
        notifications_enabled: safeData.notificationsEnabled,
        reminder_hour: safeData.reminderHour,
        reminder_minute: safeData.reminderMinute,
        reminder_period: safeData.reminderPeriod,
        onboarding_completed: true,
      };

      const { data: signUpResult, error } = await supabase.auth.signUp({
        email: data.email.trim(),
        password: data.password,
        options: {
          data: metadata,
        },
      });

      if (error) {
        return { error };
      }

      const registeredUser = signUpResult.user;
      if (signUpResult.session) {
        setSession(signUpResult.session);
        setUser(signUpResult.session.user);
      } else if (registeredUser) {
        setUser(registeredUser);
      }
      if (registeredUser) {
        const newProfile: UserProfile = {
          fullName: safeData.fullName,
          email: safeData.email.trim(),
          ageRange: safeData.ageRange,
          cognitiveWellnessRating: safeData.cognitiveWellnessRating,
          stressRating: safeData.stressRating,
          responsibilityRating: safeData.responsibilityRating,
          audioGenres: safeData.audioGenres,
          brainGames: safeData.brainGames,
          notificationsEnabled: safeData.notificationsEnabled,
          reminderHour: safeData.reminderHour,
          reminderMinute: safeData.reminderMinute,
          reminderPeriod: safeData.reminderPeriod,
        };

        setProfile(newProfile);
        await AsyncStorage.setItem(`${LOCAL_PROFILE_KEY}_${registeredUser.id}`, JSON.stringify(newProfile));
      }

      const needsEmailConfirmation = !signUpResult.session;

      return { error: null, needsEmailConfirmation };
    } catch (err) {
      return { error: err as Error };
    }
  }

  async function signOut() {
    try {
      await supabase.auth.signOut();
      if (user) {
        await AsyncStorage.removeItem(`${LOCAL_PROFILE_KEY}_${user.id}`);
      }
      setSession(null);
      setUser(null);
      setProfile(null);
    } catch (e) {
      console.error('Error signing out:', e);
    }
  }

  async function updateProfile(partial: Partial<UserProfile>): Promise<{ error: Error | null }> {
    if (!profile || !user) {
      return { error: new Error('You must be signed in to update your profile.') };
    }

    const updated: UserProfile = {
      ...profile,
      ...partial,
      fullName: (partial.fullName ?? profile.fullName ?? '').trim(),
      email: user.email || profile.email || '',
      ageRange: partial.ageRange ?? profile.ageRange ?? 'Prefer not to say',
      cognitiveWellnessRating: partial.cognitiveWellnessRating ?? profile.cognitiveWellnessRating ?? 5,
      stressRating: partial.stressRating ?? profile.stressRating ?? 5,
      responsibilityRating: partial.responsibilityRating ?? profile.responsibilityRating ?? 5,
      audioGenres: partial.audioGenres ?? profile.audioGenres ?? [],
      brainGames: partial.brainGames ?? profile.brainGames ?? [],
      notificationsEnabled: partial.notificationsEnabled ?? profile.notificationsEnabled ?? false,
      reminderHour: partial.reminderHour ?? profile.reminderHour ?? '08',
      reminderMinute: partial.reminderMinute ?? profile.reminderMinute ?? '00',
      reminderPeriod: partial.reminderPeriod ?? profile.reminderPeriod ?? 'AM',
    };

    try {
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: updated.fullName,
        age_range: updated.ageRange,
        cognitive_wellness_rating: updated.cognitiveWellnessRating,
        stress_rating: updated.stressRating,
        responsibility_rating: updated.responsibilityRating,
        audio_genres: updated.audioGenres,
        brain_games: updated.brainGames,
        notifications_enabled: updated.notificationsEnabled,
        reminder_hour: updated.reminderHour,
        reminder_minute: updated.reminderMinute,
        reminder_period: updated.reminderPeriod,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      if (error) {
        return { error: new Error(error.message) };
      }

      setProfile(updated);
      await AsyncStorage.setItem(`${LOCAL_PROFILE_KEY}_${user.id}`, JSON.stringify(updated));
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Could not save your profile.') };
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isLoading,
        signIn,
        signUpWithOnboarding,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

