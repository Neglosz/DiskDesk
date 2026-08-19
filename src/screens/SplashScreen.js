import { useEffect, useRef } from "react"
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from "react-native"
import { LinearGradient } from "expo-linear-gradient"

const { width, height } = Dimensions.get("window")

const SplashScreen = ({ onFinish }) => {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const circleScale1 = useRef(new Animated.Value(0)).current
  const circleScale2 = useRef(new Animated.Value(0)).current
  const circleScale3 = useRef(new Animated.Value(0)).current
  const iconRotate = useRef(new Animated.Value(0)).current
  const iconOpacity = useRef(new Animated.Value(0)).current
  const textOpacity = useRef(new Animated.Value(0)).current
  const textTranslate = useRef(new Animated.Value(30)).current
  const dotOpacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Orchestrated animation sequence
    Animated.sequence([
      // Initial fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      // Concentric circles expanding
      Animated.stagger(300, [
        Animated.spring(circleScale1, {
          toValue: 1,
          tension: 25,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(circleScale2, {
          toValue: 1,
          tension: 25,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(circleScale3, {
          toValue: 1,
          tension: 25,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      // Icon reveal with subtle rotation
      Animated.parallel([
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 1000,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(iconRotate, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // Text entrance
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(textTranslate, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // Decorative dots
      Animated.timing(dotOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()

    // Exit animation and finish
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        onFinish()
      })
    }, 5000)

    return () => clearTimeout(timer)
  }, [])

  const iconRotateInterpolated = iconRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDFCFB", "#F8F7F4", "#FFFEFB"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Concentric circles */}
        <View style={styles.circleContainer}>
          <Animated.View style={[styles.circle, styles.circle1, { transform: [{ scale: circleScale1 }] }]} />
          <Animated.View style={[styles.circle, styles.circle2, { transform: [{ scale: circleScale2 }] }]} />
          <Animated.View style={[styles.circle, styles.circle3, { transform: [{ scale: circleScale3 }] }]} />

          {/* Center icon - Abstract fork and spoon */}
          <Animated.View
            style={[
              styles.iconContainer,
              {
                opacity: iconOpacity,
                transform: [{ rotate: iconRotateInterpolated }],
              },
            ]}
          >
            <View style={styles.icon}>
              {/* Fork */}
              <View style={styles.fork}>
                <View style={styles.forkHandle} />
                <View style={styles.forkProng1} />
                <View style={styles.forkProng2} />
                <View style={styles.forkProng3} />
              </View>
              {/* Spoon */}
              <View style={styles.spoon}>
                <View style={styles.spoonBowl} />
                <View style={styles.spoonHandle} />
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Text content */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslate }],
            },
          ]}
        >
          <Text style={styles.title}>Dish Deck</Text>
          <View style={styles.divider}>
            <Animated.View style={[styles.dot, { opacity: dotOpacity }]} />
            <Animated.View style={[styles.dot, styles.dotMiddle, { opacity: dotOpacity }]} />
            <Animated.View style={[styles.dot, { opacity: dotOpacity }]} />
          </View>
          <Text style={styles.subtitle}>Recipe Hub</Text>
        </Animated.View>

        {/* Minimal corner marks */}
        <View style={styles.cornerTopLeft} />
        <View style={styles.cornerBottomRight} />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDFCFB",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Concentric circles
  circleContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 60,
  },
  circle: {
    position: "absolute",
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 180,
    height: 180,
    borderColor: "rgba(139, 115, 85, 0.15)",
  },
  circle2: {
    width: 140,
    height: 140,
    borderColor: "rgba(139, 115, 85, 0.25)",
  },
  circle3: {
    width: 100,
    height: 100,
    borderColor: "rgba(139, 115, 85, 0.35)",
    backgroundColor: "rgba(139, 115, 85, 0.03)",
  },
  // Icon
  iconContainer: {
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 50,
    height: 50,
    position: "relative",
  },
  // Fork
  fork: {
    position: "absolute",
    left: 8,
    top: 5,
  },
  forkHandle: {
    width: 2,
    height: 35,
    backgroundColor: "#8B7355",
    marginLeft: 6,
  },
  forkProng1: {
    position: "absolute",
    width: 2,
    height: 12,
    backgroundColor: "#8B7355",
    top: -2,
    left: 0,
  },
  forkProng2: {
    position: "absolute",
    width: 2,
    height: 12,
    backgroundColor: "#8B7355",
    top: -2,
    left: 6,
  },
  forkProng3: {
    position: "absolute",
    width: 2,
    height: 12,
    backgroundColor: "#8B7355",
    top: -2,
    left: 12,
  },
  // Spoon
  spoon: {
    position: "absolute",
    right: 8,
    top: 5,
  },
  spoonBowl: {
    width: 10,
    height: 14,
    backgroundColor: "#8B7355",
    borderRadius: 10,
    marginLeft: 2,
  },
  spoonHandle: {
    width: 2,
    height: 22,
    backgroundColor: "#8B7355",
    marginLeft: 6,
    marginTop: -1,
  },
  // Text
  textContainer: {
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "200",
    letterSpacing: 12,
    color: "#3A3A3A",
    marginBottom: 12,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#8B7355",
  },
  dotMiddle: {
    marginHorizontal: 8,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 4,
    color: "#9A9A9A",
    marginTop: 4,
  },
  // Corner marks
  cornerTopLeft: {
    position: "absolute",
    top: 50,
    left: 30,
    width: 30,
    height: 30,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "rgba(139, 115, 85, 0.25)",
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 50,
    right: 30,
    width: 30,
    height: 30,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderColor: "rgba(139, 115, 85, 0.25)",
  },
})

export default SplashScreen