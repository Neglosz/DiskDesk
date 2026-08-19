import { useEffect, useRef } from "react"
import { View, TouchableOpacity, StyleSheet, Animated, Dimensions, Platform, Text } from "react-native"
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const { width } = Dimensions.get("window")
const TAB_WIDTH = width / 5

export default function CustomTabBar({ state, descriptors, navigation }) {
  const { colors, isDarkMode } = useTheme()
  const insets = useSafeAreaInsets()

  const tabAnimations = useRef(
    state.routes.map(() => ({
      scale: new Animated.Value(1),
      translateY: new Animated.Value(0),
      iconScale: new Animated.Value(1),
    })),
  ).current

  const aiPulseAnim = useRef(new Animated.Value(1)).current
  const indicatorAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const aiIndex = state.routes.findIndex((route) => route.name === "AIChef")
    if (state.index === aiIndex) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(aiPulseAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(aiPulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ).start()
    } else {
      aiPulseAnim.setValue(1)
    }
  }, [state.index])

  useEffect(() => {
    Animated.spring(indicatorAnim, {
      toValue: state.index,
      useNativeDriver: true,
      tension: 60,
      friction: 10,
    }).start()
  }, [state.index])

  const handlePress = (index, isFocused, onPress) => {
    const { scale, translateY, iconScale } = tabAnimations[index]

    Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 0.92,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 180,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -6,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 5,
          tension: 180,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(iconScale, {
          toValue: 1.1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 5,
          tension: 180,
          useNativeDriver: true,
        }),
      ]),
    ]).start()

    if (!isFocused) {
      onPress()
    }
  }

  const getTabConfig = (routeName) => {
    const configs = {
      Home: {
        icon: "home",
        iconOutline: "home-outline",
        label: "หน้าหลัก",
        type: "ionicons",
      },
      Search: {
        icon: "search",
        iconOutline: "search-outline",
        label: "ค้นหา",
        type: "ionicons",
      },
      AIChef: {
        icon: "robot-excited",
        iconOutline: "robot-excited-outline",
        label: "AI Chef",
        type: "material",
      },
      MyKitchen: {
        icon: "book",
        iconOutline: "book-outline",
        label: "รายการโปรด",
        type: "ionicons",
      },
      Profile: {
        icon: "person",
        iconOutline: "person-outline",
        label: "โปรไฟล์",
        type: "ionicons",
      },
    }
    return configs[routeName] || configs.Home
  }

  const renderIndicator = () => {
    const aiIndex = state.routes.findIndex((route) => route.name === "AIChef")

    if (state.index === aiIndex) return null

    return (
      <Animated.View
        style={[
          styles.activeIndicator,
          {
            transform: [
              {
                translateX: indicatorAnim.interpolate({
                  inputRange: [0, 1, 2, 3, 4],
                  outputRange: [
                    TAB_WIDTH / 2 - 16,
                    TAB_WIDTH * 1.5 - 16,
                    TAB_WIDTH * 2.5 - 16,
                    TAB_WIDTH * 3.5 - 16,
                    TAB_WIDTH * 4.5 - 16,
                  ],
                }),
              },
            ],
          },
        ]}
      >
        <View style={[styles.indicatorBar, { backgroundColor: colors.primary }]} />
      </Animated.View>
    )
  }

  return (
    <View style={[styles.container, { bottom: 0, paddingBottom: insets.bottom, height: "10%" }]}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: colors.card,
          },
        ]}
      />

      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: colors.border,
        }}
      />

      {renderIndicator()}

      <View style={styles.tabsContainer}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]
          const isFocused = state.index === index
          const isAITab = route.name === "AIChef"
          const config = getTabConfig(route.name)

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            })

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name)
            }
          }

          const { scale, translateY, iconScale } = tabAnimations[index]

          if (isAITab) {
            return (
              <Animated.View
                key={route.key}
                style={[
                  styles.tab,
                  {
                    transform: [{ scale }, { translateY }],
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handlePress(index, isFocused, onPress)}
                  style={styles.tabButton}
                >
                  <View style={styles.tabContent}>
                    <Animated.View
                      style={[
                        styles.aiIconWrapper,
                        { transform: [{ scale: Animated.multiply(iconScale, aiPulseAnim) }] },
                      ]}
                    >
                      <LinearGradient
                        colors={isFocused ? [colors.primary, colors.primaryDark || colors.primary] : [colors.textSecondary, colors.primary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[styles.aiIconGradient, { borderColor: `${colors.background}33` }]}
                      >
                        <MaterialCommunityIcons
                          name={isFocused ? config.icon : config.iconOutline}
                          size={22}
                          color={colors.background}
                          style={{ top: "-5%" }}
                        />
                      </LinearGradient>
                    </Animated.View>

                    <Text
                      style={[
                        styles.tabLabel,
                        {
                          color: isFocused ? colors.primary : colors.textSecondary,
                          fontWeight: isFocused ? "400" : "300",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {config.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )
          }

          const IconComponent = config.type === "material" ? MaterialCommunityIcons : Ionicons
          const iconName = isFocused ? config.icon : config.iconOutline

          return (
            <Animated.View
              key={route.key}
              style={[
                styles.tab,
                {
                  transform: [{ scale }, { translateY }],
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handlePress(index, isFocused, onPress)}
                style={styles.tabButton}
              >
                <View style={styles.tabContent}>
                  <Animated.View
                    style={[
                      styles.iconWrapper,
                      isFocused && { backgroundColor: `${colors.primary}14` },
                      { transform: [{ scale: iconScale }] },
                    ]}
                  >
                    <IconComponent name={iconName} size={20} color={isFocused ? colors.primary : colors.textSecondary} />
                  </Animated.View>

                  <Text
                    style={[
                      styles.tabLabel,
                      {
                        color: isFocused ? colors.primary : colors.textSecondary,
                        fontWeight: isFocused ? "400" : "300",
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {config.label}
                  </Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  activeIndicator: {
    position: "absolute",
    top: 2,
    width: 32,
    height: 2,
    borderRadius: 1,
    overflow: "hidden",
  },
  indicatorBar: {
    flex: 1,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabButton: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    letterSpacing: 0.3,
  },
  aiIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
  },
  aiIconGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 20,
  },
})