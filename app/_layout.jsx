
import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { Stack, usePathname, useRouter } from 'expo-router';
import mobileAds from 'react-native-google-mobile-ads';

import Header from '../components/Header1';
import Footer from '../components/footer1';

import {
  enableHeartReminders,
} from '../components/notificationService';

const NOTIFICATION_INTRO_KEY = '@heart_rate/notification_intro_seen';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Initialize AdMob once when the app starts
  useEffect(() => {
    mobileAds()
      .initialize()
      .then(() => console.log('AdMob initialized'))
      .catch((e) => console.log('AdMob init failed:', e));
  }, []);

  // Show notification introduction on first launch only
  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const alreadySeen = await AsyncStorage.getItem(
          NOTIFICATION_INTRO_KEY
        );

        if (alreadySeen === 'true') {
          return;
        }

        // Save that the introduction has been shown
        await AsyncStorage.setItem(
          NOTIFICATION_INTRO_KEY,
          'true'
        );

        Alert.alert(
          '❤️ Stay Healthy!',
          'Would you like to receive reminders every 2 hours to check your heart rate? Enable notifications to stay on track with your health.',
          [
            {
              text: 'Maybe Later',
              style: 'cancel',
            },
            {
              text: 'Allow Notifications',
              onPress: async () => {
                try {
                  const enabled = await enableHeartReminders();

                  
                } catch (error) {
                  console.log(
                    'Notification error:',
                    error
                  );

                  Alert.alert(
                    'Error',
                    'Unable to enable notifications. Please try again.'
                  );
                }
              },
            },
          ],
          { cancelable: false }
        );
      } catch (error) {
        console.log('First launch check failed:', error);
      }
    };

    checkFirstLaunch();
  }, []);

  const isScanner = pathname === '/scanner';

  const activeTab =
    pathname === '/home' ? 'Home' :
    pathname === '/activity' ? 'Activity' :
    pathname === '/profile' ? 'Profile' :
    pathname === '/' ? 'Heart Rate' : '';

  const titles = {
    '/': 'Heart Rate',
    '/home': 'Home',
    '/activity': 'Activity',
    '/profile': 'Profile',
  };

  const handleTabPress = (tab) => {
    const routes = {
      Home: '/home',
      'Heart Rate': '/',
      Activity: '/activity',
      Profile: '/profile',
    };

    if (routes[tab]) {
      router.replace(routes[tab]);
    }
  };

  return (
    <View style={styles.container}>

      {!isScanner && (
        <Header
          title={titles[pathname] || 'Health Tracker'}
          onBackPress={() => router.back()}
          onSettingsPress={() => router.push('/profile')}
        />
      )}

      <View style={styles.screen}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="home" />
          <Stack.Screen name="activity" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="scanner" />
        </Stack>
      </View>

      {!isScanner && (
        <Footer
          activeTab={activeTab}
          onTabPress={handleTabPress}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  screen: {
    flex: 1,
  },
});
