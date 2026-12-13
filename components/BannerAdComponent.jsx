
import React, { useEffect, useCallback, useRef } from 'react';
import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';
import { useFocusEffect } from 'expo-router';

const USE_TEST_ADS = false; // Set to true for testing, false for production

const useTest = USE_TEST_ADS; // remove "__DEV__ ||"

const INTERSTITIAL_ID = useTest
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-6741963315615698/8386325581';

const MyAds = () => {
  const interstitial = useRef(null);
  const isLoaded = useRef(false);
  const isFocused = useRef(false);
  const pendingShow = useRef(false);
  const hasShownOnThisFocus = useRef(false);

  useEffect(() => {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    interstitial.current = ad;

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      console.log('Interstitial loaded');
      isLoaded.current = true;

      if (isFocused.current && pendingShow.current) {
        pendingShow.current = false;
        hasShownOnThisFocus.current = true;
        ad.show();
      }
    });

    const unsubOpened = ad.addAdEventListener(AdEventType.OPENED, () => {
      console.log('Interstitial opened');
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      console.log('Interstitial closed');
      isLoaded.current = false;
      ad.load();
    });

    const unsubError = ad.addAdEventListener(AdEventType.ERROR, error => {
      console.log('Interstitial error:', error);
      isLoaded.current = false;
      pendingShow.current = false;
    });

    console.log('Loading interstitial:', INTERSTITIAL_ID);
    ad.load();

    return () => {
      unsubLoaded();
      unsubOpened();
      unsubClosed();
      unsubError();
      interstitial.current = null;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      isFocused.current = true;
      hasShownOnThisFocus.current = false;

      if (isLoaded.current && interstitial.current) {
        hasShownOnThisFocus.current = true;
        interstitial.current.show();
      } else {
        pendingShow.current = true;
        console.log('Waiting for interstitial to load');
      }

      return () => {
        isFocused.current = false;
        pendingShow.current = false;
      };
    }, [])
  );

  return null;
};

export default MyAds;
