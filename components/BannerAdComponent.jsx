import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// Set to true to always use Google's test ads (they always load).
// Set to false before publishing to use your real ads.
const USE_TEST_ADS = true;

const useTest = __DEV__ || USE_TEST_ADS;

// AD UNIT IDs
const BANNER_ID = useTest
  ? TestIds.ADAPTIVE_BANNER
  : 'ca-app-pub-7759379869612481/9538397796';

const INTERSTITIAL_ID = useTest
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-7759379869612481/2666079717';

const REWARDED_ID = useTest
  ? TestIds.REWARDED
  : 'ca-app-pub-7759379869612481/5100671368';

// Turns an ad error into readable text
const formatError = (error) => {
  const code = error?.code ?? 'unknown';
  const message = error?.message ?? String(error);
  return `${code}: ${message}`;
};

const MyAds = () => {
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);
  const [rewardedLoaded, setRewardedLoaded] = useState(false);

  // Error text shown on screen (so you can read it in the APK)
  const [bannerError, setBannerError] = useState('');
  const [interstitialError, setInterstitialError] = useState('');
  const [rewardedError, setRewardedError] = useState('');

  // Created inside the component, not at the top of the file
  const interstitial = useMemo(
    () =>
      InterstitialAd.createForAdRequest(INTERSTITIAL_ID, {
        requestNonPersonalizedAdsOnly: true,
      }),
    []
  );

  const rewarded = useMemo(
    () =>
      RewardedAd.createForAdRequest(REWARDED_ID, {
        requestNonPersonalizedAdsOnly: true,
      }),
    []
  );

  // INTERSTITIAL
  useEffect(() => {
    const unsubLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        setInterstitialLoaded(true);
        setInterstitialError('');
      }
    );
    const unsubClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setInterstitialLoaded(false);
        interstitial.load();
      }
    );
    const unsubError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      error => {
        console.log('Interstitial error:', error);
        setInterstitialError(formatError(error));
      }
    );

    try {
      interstitial.load();
    } catch (e) {
      console.log('Interstitial load failed:', e);
      setInterstitialError(formatError(e));
    }

    return () => {
      unsubLoaded();
      unsubClosed();
      unsubError();
    };
  }, [interstitial]);

  // REWARDED
  useEffect(() => {
    const unsubLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setRewardedLoaded(true);
        setRewardedError('');
      }
    );
    const unsubEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => console.log('User earned reward:', reward)
    );
    const unsubClosed = rewarded.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setRewardedLoaded(false);
        rewarded.load();
      }
    );
    const unsubError = rewarded.addAdEventListener(
      AdEventType.ERROR,
      error => {
        console.log('Rewarded ad error:', error);
        setRewardedError(formatError(error));
      }
    );

    try {
      rewarded.load();
    } catch (e) {
      console.log('Rewarded load failed:', e);
      setRewardedError(formatError(e));
    }

    return () => {
      unsubLoaded();
      unsubEarned();
      unsubClosed();
      unsubError();
    };
  }, [rewarded]);

  const showInterstitial = () => {
    try {
      if (interstitialLoaded) interstitial.show();
    } catch (e) {
      console.log('Interstitial show failed:', e);
      setInterstitialError(formatError(e));
    }
  };

  const showRewarded = () => {
    try {
      if (rewardedLoaded) rewarded.show();
    } catch (e) {
      console.log('Rewarded show failed:', e);
      setRewardedError(formatError(e));
    }
  };

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={BANNER_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => setBannerError('')}
        onAdFailedToLoad={error => {
          console.log('Banner error:', error);
          setBannerError(formatError(error));
        }}
      />
      {bannerError ? (
        <Text style={styles.errorText}>Banner: {bannerError}</Text>
      ) : null}

      <TouchableOpacity
        style={styles.button}
        disabled={!interstitialLoaded}
        onPress={showInterstitial}
      >
        <Text style={styles.buttonText}>
          {interstitialLoaded ? 'Show Interstitial Ad' : 'Loading Interstitial...'}
        </Text>
      </TouchableOpacity>
      {interstitialError ? (
        <Text style={styles.errorText}>Interstitial: {interstitialError}</Text>
      ) : null}

      <TouchableOpacity
        style={styles.button}
        disabled={!rewardedLoaded}
        onPress={showRewarded}
      >
        <Text style={styles.buttonText}>
          {rewardedLoaded ? 'Show Rewarded Ad' : 'Loading Rewarded...'}
        </Text>
      </TouchableOpacity>
      {rewardedError ? (
        <Text style={styles.errorText}>Rewarded: {rewardedError}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 5,
  },
  button: {
    width: '80%',
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
  },
  errorText: {
    width: '80%',
    fontSize: 10,
    color: '#b91c1c',
    marginTop: 2,
  },
});

export default MyAds;