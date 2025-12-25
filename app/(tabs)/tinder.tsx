import React, { useCallback, useState } from "react";
import { Dimensions, Image, StyleSheet, Text, View } from "react-native";
import {
    Gesture,
    GestureDetector,
    GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
    Extrapolate,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

interface Profile {
  id: number;
  name: string;
  age: number;
  image: string;
  bio: string;
}

const profiles: Profile[] = [
  {
    id: 1,
    name: "Sarah",
    age: 25,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
    bio: "Love traveling and photography",
  },
  {
    id: 2,
    name: "Emma",
    age: 23,
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=600&fit=crop",
    bio: "Coffee enthusiast ☕",
  },
  {
    id: 3,
    name: "Jessica",
    age: 27,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
    bio: "Adventure seeker 🏔️",
  },
  {
    id: 4,
    name: "Olivia",
    age: 24,
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop",
    bio: "Art and music lover 🎨",
  },
  {
    id: 5,
    name: "Sophia",
    age: 26,
    image:
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400&h=600&fit=crop",
    bio: "Fitness and wellness 💪",
  },
];

interface CardProps {
  profile: Profile;
  index: number;
  activeIndex: number;
  onSwipe: (direction: "left" | "right") => void;
}

const Card: React.FC<CardProps> = ({
  profile,
  index,
  activeIndex,
  onSwipe,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isActive = index === activeIndex;

  const panGesture = Gesture.Pan()
    .enabled(isActive)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(translateX.value) > SWIPE_THRESHOLD) {
        const direction: "left" | "right" =
          translateX.value > 0 ? "right" : "left";
        const targetX =
          translateX.value > 0 ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;

        translateX.value = withTiming(
          targetX,
          { duration: 300 },
          (finished) => {
            if (finished) {
              runOnJS(onSwipe)(direction);
              translateX.value = 0;
              translateY.value = 0;
            }
          }
        );
        translateY.value = withTiming(translateY.value + event.velocityY * 0.1);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolate.CLAMP
    );

    const scale = interpolate(
      index - activeIndex,
      [0, 1, 2],
      [1, 0.95, 0.9],
      Extrapolate.CLAMP
    );

    const cardTranslateY = interpolate(
      index - activeIndex,
      [0, 1, 2],
      [0, -10, -20],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateX: isActive ? translateX.value : 0 },
        { translateY: isActive ? translateY.value : cardTranslateY },
        { rotate: isActive ? `${rotate}deg` : "0deg" },
        { scale },
      ],
      zIndex: profiles.length - index,
    };
  });

  const likeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const nopeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, animatedStyle]}>
        <Image source={{ uri: profile.image }} style={styles.image} />
        <Animated.View style={[styles.likeStamp, likeStyle]}>
          <Text style={styles.stampText}>LIKE</Text>
        </Animated.View>
        <Animated.View style={[styles.nopeStamp, nopeStyle]}>
          <Text style={styles.stampText}>NOPE</Text>
        </Animated.View>
        <View style={styles.info}>
          <Text style={styles.name}>
            {profile.name}, {profile.age}
          </Text>
          <Text style={styles.bio}>{profile.bio}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

const App: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [matches, setMatches] = useState<string[]>([]);
  const [passes, setPasses] = useState<string[]>([]);

  const onSwipe = useCallback(
    (direction: "left" | "right") => {
      const currentProfile = profiles[activeIndex];

      if (direction === "right") {
        setMatches((prev) => [...prev, currentProfile.name]);
      } else {
        setPasses((prev) => [...prev, currentProfile.name]);
      }

      setActiveIndex((prev) => prev + 1);
    },
    [activeIndex]
  );

  if (activeIndex >= profiles.length) {
    return (
      <GestureHandlerRootView style={styles.container}>
        <View style={styles.endContainer}>
          <Text style={styles.endTitle}>No More Profiles!</Text>
          <Text style={styles.endSubtitle}>You've seen all the cards</Text>
          <View style={styles.stats}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{matches.length}</Text>
              <Text style={styles.statLabel}>Likes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{passes.length}</Text>
              <Text style={styles.statLabel}>Passes</Text>
            </View>
          </View>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🔥 Swipe Cards</Text>
      </View>

      <View style={styles.cardContainer}>
        {profiles.map((profile, index) => {
          if (index < activeIndex) return null;
          if (index > activeIndex + 2) return null;

          return (
            <Card
              key={profile.id}
              profile={profile}
              index={index}
              activeIndex={activeIndex}
              onSwipe={onSwipe}
            />
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.hint}>
          ← Swipe left to pass | Swipe right to like →
        </Text>
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: "center",
  },
  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ff4458",
  },
  cardContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    position: "absolute",
    width: SCREEN_WIDTH * 0.9,
    height: "75%",
    backgroundColor: "white",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  info: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  bio: {
    fontSize: 16,
    color: "#666",
  },
  likeStamp: {
    position: "absolute",
    top: 50,
    right: 30,
    borderWidth: 4,
    borderColor: "#4caf50",
    borderRadius: 10,
    padding: 10,
    transform: [{ rotate: "15deg" }],
  },
  nopeStamp: {
    position: "absolute",
    top: 50,
    left: 30,
    borderWidth: 4,
    borderColor: "#f44336",
    borderRadius: 10,
    padding: 10,
    transform: [{ rotate: "-15deg" }],
  },
  stampText: {
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 2,
    color: "white",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  footer: {
    paddingVertical: 20,
    alignItems: "center",
  },
  hint: {
    fontSize: 14,
    color: "#999",
  },
  endContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  endTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  endSubtitle: {
    fontSize: 18,
    color: "#666",
    marginBottom: 40,
  },
  stats: {
    flexDirection: "row",
    gap: 30,
  },
  statBox: {
    alignItems: "center",
    backgroundColor: "white",
    padding: 30,
    borderRadius: 15,
    minWidth: 120,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statNumber: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#ff4458",
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 16,
    color: "#666",
  },
});

export default App;
