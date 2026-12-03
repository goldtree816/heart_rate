
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// AD UNIT IDs

const AdUnitId = __DEV__
  ? TestIds.ADAPTIVE_BANNER
  : 'ca-app-pub-7759379869612481/9538397796';

const AdUnitId2 = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-7759379869612481/2666079717';

const AdUnitId3 = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-7759379869612481/5100671368';

// CREATE AD INSTANCES

const interstitial = InterstitialAd.createForAdRequest(
  AdUnitId2,
  {
    requestNonPersonalizedAdsOnly: true,
  }
);

const rewarded = RewardedAd.createForAdRequest(
  AdUnitId3,
  {
    requestNonPersonalizedAdsOnly: true,
  }
);

// MAIN COMPONENT

const MyAds = () => {
  const [loaded, setLoaded] = useState(false);
  const [loaded2, setLoaded2] = useState(false);

  // INTERSTITIAL AD

  useEffect(() => {
    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => setLoaded(true)
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setLoaded(false);
        interstitial.load();
      }
    );

    const unsubscribeError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      error => console.log('Interstitial error:', error)
    );

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, []);

  // REWARDED AD

  useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => setLoaded2(true)
    );

    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => {
        console.log('User earned reward:', reward);
      }
    );

    const unsubscribeClosed = rewarded.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setLoaded2(false);
        rewarded.load();
      }
    );

    const unsubscribeError = rewarded.addAdEventListener(
      AdEventType.ERROR,
      error => console.log('Rewarded ad error:', error)
    );

    rewarded.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, []);

  // UI

  return (
    <View style={styles.container}>

      {/* BANNER AD */}

      <BannerAd
        unitId={AdUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
      />

      {/* INTERSTITIAL AD BUTTON */}

      <TouchableOpacity
        style={styles.button}
        disabled={!loaded}
        onPress={() => {
          if (loaded) {
            interstitial.show();
          }
        }}
      >
        <Text style={styles.buttonText}>
          {loaded ? 'Show Interstitial Ad' : 'Loading Interstitial...'}
        </Text>
      </TouchableOpacity>

      {/* REWARDED AD BUTTON */}

      <TouchableOpacity
        style={styles.button}
        disabled={!loaded2}
        onPress={() => {
          if (loaded2) {
            rewarded.show();
          }
        }}
      >
        <Text style={styles.buttonText}>
          {loaded2 ? 'Show Rewarded Ad' : 'Loading Rewarded...'}
        </Text>
      </TouchableOpacity>

    </View>
  );
};

// STYLES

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
});

export default MyAds;
