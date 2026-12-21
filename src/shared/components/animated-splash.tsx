import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut, useReducedMotion, ZoomIn } from "react-native-reanimated";
import Svg, { Circle, G, Path } from "react-native-svg";

import { flowerColors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

const flowerSize = 160;
const flowerViewBox = "232 232 560 560";
const flowerCenter = 512;
const centerRadius = 38;
const petalPath =
  "M 492 430 C 480 402 444 378 444 326 A 68 68 0 0 1 580 326 C 580 378 544 402 532 430 A 21 21 0 0 1 492 430 Z";

const petalDelay = 50;
const petalDuration = 280;
const petalBounce = 0.55;
const fadeDuration = 180;

type AnimatedSplashProps = {
  appReady: boolean;
};

export function AnimatedSplash({ appReady }: AnimatedSplashProps) {
  const { center, petals } = flowerColors[useAppColorScheme()];
  const reducedMotion = useReducedMotion();
  const [isFlowerOpen, setIsFlowerOpen] = useState(false);
  const lastPetalDelay = (petals.length - 1) * petalDelay;
  const flowerDuration = reducedMotion ? 0 : lastPetalDelay + petalDuration;

  useEffect(() => {
    const timer = setTimeout(() => setIsFlowerOpen(true), flowerDuration);

    return () => clearTimeout(timer);
  }, [flowerDuration]);

  if (appReady && isFlowerOpen) {
    return null;
  }

  return (
    <Animated.View
      exiting={FadeOut.duration(fadeDuration)}
      onLayout={() => SplashScreen.hide()}
      style={StyleSheet.absoluteFill}
      className="items-center justify-center bg-background"
    >
      <View style={{ width: flowerSize, height: flowerSize }}>
        <Svg viewBox={flowerViewBox} style={StyleSheet.absoluteFill}>
          <Circle cx={flowerCenter} cy={flowerCenter} r={centerRadius} fill={center} />
        </Svg>
        {petals.map((color, index) => (
          <Animated.View
            key={color}
            entering={ZoomIn.delay(index * petalDelay).springify(petalDuration).dampingRatio(petalBounce)}
            style={StyleSheet.absoluteFill}
          >
            <Svg viewBox={flowerViewBox} style={StyleSheet.absoluteFill}>
              <G rotation={(index * 360) / petals.length} origin={`${flowerCenter}, ${flowerCenter}`}>
                <Path d={petalPath} fill={color} />
              </G>
            </Svg>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
}
