
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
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

// ========================================
// AD UNIT IDs
// ========================================

// Banner Ad
const bannerAdUnitId = __DEV__
  ? TestIds.ADAPTIVE_BANNER
  : 'YOUR_BANNER_AD_UNIT_ID';

// Interstitial Ad
const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : 'YOUR_INTERSTITIAL_AD_UNIT_ID';

// Rewarded Ad
const rewardedAdUnitId = __DEV__
  ? TestIds.REWARDED
  : 'YOUR_REWARDED_AD_UNIT_ID';

export default function BannerAdComponent({
  showOnOpen = false,
}) {
  // ========================================
  // STATES AND REFS
  // ========================================

  const interstitialRef = useRef(null);
  const rewardedRef = useRef(null);

  const hasShownRef = useRef(false);

  const [interstitialLoaded, setInterstitialLoaded] =
    useState(false);

  const [rewardedLoaded, setRewardedLoaded] =
    useState(false);

  const [rewardMessage, setRewardMessage] =
    useState('');

  // ========================================
  // LOAD INTERSTITIAL AND REWARDED ADS
  // ========================================

  useEffect(() => {
    // INTERSTITIAL AD
    const interstitial = InterstitialAd.createForAdRequest(
      interstitialAdUnitId
    );

    interstitialRef.current = interstitial;

    const unsubscribeInterstitialLoaded =
      interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          setInterstitialLoaded(true);
          console.log('Interstitial ad loaded');
        }
      );

    const unsubscribeInterstitialClosed =
      interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          setInterstitialLoaded(false);

          // Load the next interstitial ad
          interstitial.load();
        }
      );

    const unsubscribeInterstitialError =
      interstitial.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          console.log('Interstitial error:', error);
          setInterstitialLoaded(false);
        }
      );

    interstitial.load();

    // REWARDED AD
    const rewarded = RewardedAd.createForAdRequest(
      rewardedAdUnitId,
      {
        keywords: ['fashion', 'clothing'],
      }
    );

    rewardedRef.current = rewarded;

    const unsubscribeRewardedLoaded =
      rewarded.addAdEventListener(
        RewardedAdEventType.LOADED,
        () => {
          setRewardedLoaded(true);
          console.log('Rewarded ad loaded');
        }
      );

    const unsubscribeRewardedEarned =
      rewarded.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        (reward) => {
          console.log('User earned reward:', reward);

          setRewardMessage(
            `Congratulations! You earned ${reward.amount} ${reward.type}.`
          );
        }
      );

    const unsubscribeRewardedClosed =
      rewarded.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          setRewardedLoaded(false);

          // Load the next rewarded ad
          rewarded.load();
        }
      );

    const unsubscribeRewardedError =
      rewarded.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          console.log('Rewarded ad error:', error);
          setRewardedLoaded(false);
        }
      );

    rewarded.load();

    // CLEANUP
    return () => {
      unsubscribeInterstitialLoaded();
      unsubscribeInterstitialClosed();
      unsubscribeInterstitialError();

      unsubscribeRewardedLoaded();
      unsubscribeRewardedEarned();
      unsubscribeRewardedClosed();
      unsubscribeRewardedError();

      interstitialRef.current = null;
      rewardedRef.current = null;
    };
  }, []);

  // ========================================
  // AUTOMATIC INTERSTITIAL AD ON HOME OPEN
  // ========================================

  useEffect(() => {
    if (
      showOnOpen &&
      interstitialLoaded &&
      !hasShownRef.current
    ) {
      hasShownRef.current = true;

      const showAd = async () => {
        try {
          await interstitialRef.current?.show();
          setInterstitialLoaded(false);
        } catch (error) {
          console.log(
            'Error showing automatic interstitial:',
            error
          );
        }
      };

      showAd();
    }
  }, [showOnOpen, interstitialLoaded]);

  // ========================================
  // SHOW REWARDED AD
  // ========================================

  const showRewardedAd = async () => {
    if (!rewardedRef.current || !rewardedLoaded) {
      console.log('Rewarded ad is not ready');
      return;
    }

    setRewardMessage('');

    try {
      await rewardedRef.current.show();
      setRewardedLoaded(false);
    } catch (error) {
      console.log('Error showing rewarded ad:', error);
    }
  };

  // ========================================
  // UI
  // ========================================

  return (
    <View
      style={{
        width: '100%',
        alignItems: 'center',
      }}
    >
      {/* BANNER AD */}
      <BannerAd
        unitId={bannerAdUnitId}
        size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => {
          console.log('Banner ad loaded');
        }}
        onAdFailedToLoad={(error) => {
          console.log('Banner ad failed:', error);
        }}
      />

      {/* REWARDED AD OPTION */}
      {rewardedLoaded && (
        <Text
          onPress={showRewardedAd}
          style={{
            marginTop: 12,
            padding: 10,
            color: '#2563eb',
            fontWeight: '600',
          }}
        >
          Watch Ad & Earn Reward
        </Text>
      )}

      {/* REWARD MESSAGE */}
      {rewardMessage !== '' && (
        <Text
          style={{
            marginTop: 10,
            color: '#16a34a',
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {rewardMessage}
        </Text>
      )}
    </View>
  );
}
