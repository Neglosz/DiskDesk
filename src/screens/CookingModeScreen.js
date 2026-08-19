import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Vibration,
  Animated,
  ScrollView,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme, useCookingHistory } from "../hooks"
import { useState, useEffect, useRef } from "react"
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake"
import { useAudioPlayer } from "expo-audio"

const { height, width } = Dimensions.get("window")

const CookingModeScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { addCookingHistory } = useCookingHistory()
  const { menuItem } = route.params

  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [timerPaused, setTimerPaused] = useState(false)
  const [detectedTime, setDetectedTime] = useState(null)
  const [customTimerModalVisible, setCustomTimerModalVisible] = useState(false)
  const [customMinutes, setCustomMinutes] = useState("")
  const [customSeconds, setCustomSeconds] = useState("")
  const [isStopwatchMode, setIsStopwatchMode] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const circleScale = useRef(new Animated.Value(0)).current
  const timerPulse = useRef(new Animated.Value(1)).current

  const timerInterval = useRef(null)
  const isAlarmPlaying = useRef(false)
  const isBeepPlaying = useRef(false)

  const beepPlayer = useAudioPlayer(require("../../assets/sounds/beep.mp3"))
  const alarmPlayer = useAudioPlayer(require("../../assets/sounds/alarm.mp3"))

  const steps = menuItem?.steps || []
  const currentStep = steps[currentStepIndex]

  // Entrance Animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(circleScale, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  // Timer Pulse Animation
  useEffect(() => {
    if (isTimerRunning && !timerPaused) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(timerPulse, {
            toValue: 1.02,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(timerPulse, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      )
      pulse.start()
      return () => pulse.stop()
    } else {
      timerPulse.setValue(1)
    }
  }, [isTimerRunning, timerPaused])

  const detectTimerFromText = (text) => {
    if (!text) return null

    const hourPatterns = [
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*ชม\.?/i,
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*hours?/i,
      /(\d+(?:\.\d+)?)\s*ชั่วโมง/i,
      /(\d+(?:\.\d+)?)\s*ชม\.?/i,
      /(\d+(?:\.\d+)?)\s*hours?/i,
    ]

    for (const pattern of hourPatterns) {
      const match = text.match(pattern)
      if (match) {
        const value1 = Number.parseFloat(match[1])
        const value2 = match[2] ? Number.parseFloat(match[2]) : null
        const hours = value2 ? Math.max(value1, value2) : value1

        const minuteMatch =
          text.match(/ชั่วโมง\s*(?:กับ)?\s*(\d+(?:\.\d+)?)\s*นาที/i) ||
          text.match(/ชม\.?\s*(?:กับ)?\s*(\d+(?:\.\d+)?)\s*นาที/i) ||
          text.match(/hours?\s*(?:and)?\s*(\d+(?:\.\d+)?)\s*min(?:ute)?s?/i)

        const additionalMinutes = minuteMatch ? Number.parseFloat(minuteMatch[1]) : 0
        return Math.round(hours * 3600 + additionalMinutes * 60)
      }
    }

    const minutePatterns = [
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*นาที/i,
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*min(?:ute)?s?/i,
      /(\d+(?:\.\d+)?)\s*นาที/i,
      /(\d+(?:\.\d+)?)\s*min(?:ute)?s?/i,
    ]

    for (const pattern of minutePatterns) {
      const match = text.match(pattern)
      if (match) {
        const value1 = Number.parseFloat(match[1])
        const value2 = match[2] ? Number.parseFloat(match[2]) : null
        const minutes = value2 ? Math.max(value1, value2) : value1
        return Math.round(minutes * 60)
      }
    }

    const secondPatterns = [
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*วินาที/i,
      /(\d+(?:\.\d+)?)\s*(?:ถึง|-|ถึง)\s*(\d+(?:\.\d+)?)\s*sec(?:ond)?s?/i,
      /(\d+(?:\.\d+)?)\s*วินาที/i,
      /(\d+(?:\.\d+)?)\s*sec(?:ond)?s?/i,
    ]

    for (const pattern of secondPatterns) {
      const match = text.match(pattern)
      if (match) {
        const value1 = Number.parseFloat(match[1])
        const value2 = match[2] ? Number.parseFloat(match[2]) : null
        const seconds = value2 ? Math.max(value1, value2) : value1
        return Math.round(seconds)
      }
    }

    return null
  }

  useEffect(() => {
    if (currentStep) {
      const time = detectTimerFromText(currentStep)
      setDetectedTime(time)
      setTimerSeconds(0)
      setIsTimerRunning(false)
      setTimerPaused(false)
      setIsStopwatchMode(false)
    }
  }, [currentStepIndex])

  useEffect(() => {
    if (isTimerRunning && !timerPaused) {
      timerInterval.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (isStopwatchMode) {
            return prev + 1
          } else {
            if (prev <= 1) {
              handleTimerComplete()
              return 0
            }

            if (prev === 120 || prev === 60 || prev === 30) {
              playPreAlertSound()
              Vibration.vibrate(200)
            }

            return prev - 1
          }
        })
      }, 1000)
    } else {
      if (timerInterval.current) {
        clearInterval(timerInterval.current)
      }
    }

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current)
      }
    }
  }, [isTimerRunning, timerPaused, timerSeconds, isStopwatchMode])

  useEffect(() => {
    activateKeepAwakeAsync()
    return () => {
      deactivateKeepAwake()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current)
        timerInterval.current = null
      }

      if (isAlarmPlaying.current) {
        try {
          alarmPlayer.pause()
          isAlarmPlaying.current = false
        } catch (error) {}
      }

      if (isBeepPlaying.current) {
        try {
          beepPlayer.pause()
          isBeepPlaying.current = false
        } catch (error) {}
      }
    }
  }, [])

  const playPreAlertSound = () => {
    try {
      beepPlayer.volume = 1.0
      beepPlayer.seekTo(0)
      beepPlayer.play()
      isBeepPlaying.current = true
    } catch (error) {
      console.log("⚠️ Beep sound error:", error.message)
    }
  }

  const playAlertSound = () => {
    try {
      alarmPlayer.volume = 1.0
      alarmPlayer.loop = true
      alarmPlayer.seekTo(0)
      alarmPlayer.play()
      isAlarmPlaying.current = true
    } catch (error) {
      console.log("⚠️ Alarm sound error:", error.message)
    }
  }

  const handleTimerComplete = async () => {
    setIsTimerRunning(false)
    Vibration.vibrate([500, 200, 500, 200, 500])
    await playAlertSound()

    Alert.alert("หมดเวลาแล้ว", `ขั้นตอนที่ ${currentStepIndex + 1} เสร็จแล้ว`, [
      {
        text: "ตกลง",
        onPress: () => {
          if (isAlarmPlaying.current) {
            try {
              alarmPlayer.pause()
              isAlarmPlaying.current = false
            } catch (error) {}
          }
        },
      },
    ])
  }

  const startTimer = (seconds, stopwatchMode = false) => {
    setTimerSeconds(seconds)
    setIsTimerRunning(true)
    setTimerPaused(false)
    setIsStopwatchMode(stopwatchMode)
  }

  const startCustomTimer = () => {
    const mins = Number.parseInt(customMinutes) || 0
    const secs = Number.parseInt(customSeconds) || 0
    const totalSeconds = mins * 60 + secs

    if (totalSeconds > 0) {
      startTimer(totalSeconds, false)
      setCustomTimerModalVisible(false)
      setCustomMinutes("")
      setCustomSeconds("")
    } else {
      Alert.alert("กรุณาใส่เวลา", "กรุณาระบุเวลาที่ต้องการจับเวลา")
    }
  }

  const startQuickTimer = (minutes) => {
    startTimer(minutes * 60, false)
  }

  const startStopwatch = () => {
    startTimer(0, true)
  }

  const pauseTimer = () => {
    setTimerPaused(!timerPaused)
  }

  const stopTimer = () => {
    if (isStopwatchMode && timerSeconds > 0) {
      Alert.alert("เวลาที่ใช้", `รวมทั้งหมด: ${formatTime(timerSeconds)}`, [{ text: "ตกลง" }])
    }

    setIsTimerRunning(false)
    setTimerPaused(false)
    setTimerSeconds(0)
    setIsStopwatchMode(false)

    if (isAlarmPlaying.current) {
      try {
        alarmPlayer.pause()
        isAlarmPlaying.current = false
      } catch (error) {}
    }
  }

  const addTime = (seconds) => {
    setTimerSeconds((prev) => Math.max(0, prev + seconds))
  }

  const goToNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      stopTimer()
      setCurrentStepIndex((prev) => prev + 1)
    } else {
      stopTimer()
      Alert.alert("ทำอาหารเสร็จแล้ว", "คุณต้องการบันทึกประวัติการทำอาหารนี้หรือไม่?", [
        {
          text: "ไม่บันทึก",
          style: "cancel",
          onPress: () => {
            navigation.goBack()
          },
        },
        {
          text: "บันทึก",
          onPress: async () => {
            try {
              await addCookingHistory({
                recipeId: menuItem.id,
                recipeName: menuItem.name,
                recipeImage: typeof menuItem.image === "string" ? menuItem.image : null,
                status: "เสร็จแล้ว",
              })
              Alert.alert("สำเร็จ", "บันทึกประวัติการทำอาหารเรียบร้อยแล้ว", [
                {
                  text: "ตกลง",
                  onPress: () => navigation.goBack(),
                },
              ])
            } catch (error) {
              Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกประวัติได้", [
                {
                  text: "ตกลง",
                  onPress: () => navigation.goBack(),
                },
              ])
            }
          },
        },
      ])
    }
  }

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      stopTimer()
      setCurrentStepIndex((prev) => prev - 1)
    }
  }

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const progress = steps.length > 0 ? (currentStepIndex + 1) / steps.length : 0

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={colors.gradient} style={StyleSheet.absoluteFillObject} />

      {/* Minimal Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => {
            Alert.alert("ออกจากโหมดทำอาหาร", "คุณต้องการออกจากโหมดทำอาหารหรือไม่?", [
              { text: "ยกเลิก", style: "cancel" },
              {
                text: "ออก",
                style: "destructive",
                onPress: () => {
                  stopTimer()
                  navigation.goBack()
                },
              },
            ])
          }}
        >
          <Ionicons name="close" size={24} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.menuName, { color: colors.text }]}>{menuItem?.name}</Text>
          <View style={styles.progressDots}>
            {steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  {
                    backgroundColor: index <= currentStepIndex ? colors.primary : colors.border,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Step Number with Concentric Circles */}
        <Animated.View
          style={[
            styles.stepNumberContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: circleScale }],
            },
          ]}
        >
          <View style={[styles.circle, styles.circle1, { borderColor: colors.border }]} />
          <View style={[styles.circle, styles.circle2, { borderColor: colors.border }]} />
          <View
            style={[
              styles.circle,
              styles.circle3,
              { borderColor: colors.primary, backgroundColor: `${colors.primary}08` },
            ]}
          />

          <View style={[styles.stepNumberCircle, { backgroundColor: colors.primary }]}>
            <Text style={styles.stepNumberText}>{currentStepIndex + 1}</Text>
          </View>
        </Animated.View>

        {/* Step Content */}
        <Animated.View style={[styles.stepContent, { opacity: fadeAnim }]}>
          <Text style={[styles.stepLabel, { color: colors.textSecondary }]}>
            ขั้นตอนที่ {currentStepIndex + 1} จาก {steps.length}
          </Text>
          <Text style={[styles.stepText, { color: colors.text }]}>{currentStep || "ไม่มีขั้นตอน"}</Text>
        </Animated.View>

        {/* Timer Display */}
        {isTimerRunning && (
          <Animated.View
            style={[
              styles.timerDisplay,
              {
                opacity: fadeAnim,
                transform: [{ scale: timerPulse }],
              },
            ]}
          >
            <View style={[styles.timerCard, { backgroundColor: colors.card }]}>
              {isStopwatchMode && (
                <View style={styles.timerBadge}>
                  <View style={[styles.timerBadgeDot, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.timerBadgeText, { color: colors.textSecondary }]}>กำลังจับเวลา</Text>
                </View>
              )}

              <Text style={[styles.timerText, { color: colors.primary }]}>{formatTime(timerSeconds)}</Text>

              {!isStopwatchMode && detectedTime && (
                <View style={styles.timerProgress}>
                  <View style={[styles.timerProgressBar, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.timerProgressFill,
                        {
                          width: `${(timerSeconds / detectedTime) * 100}%`,
                          backgroundColor: colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              {/* Timer Controls */}
              <View style={styles.timerControls}>
                <TouchableOpacity style={[styles.timerControlBtn, { borderColor: colors.border }]} onPress={pauseTimer}>
                  <Ionicons name={timerPaused ? "play" : "pause"} size={20} color={colors.primary} />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.timerControlBtn, { borderColor: colors.border }]} onPress={stopTimer}>
                  <Ionicons name="stop" size={20} color={colors.primary} />
                </TouchableOpacity>

                {!isStopwatchMode && (
                  <>
                    <TouchableOpacity
                      style={[styles.timerControlBtn, { borderColor: colors.border }]}
                      onPress={() => addTime(60)}
                    >
                      <Text style={[styles.timerControlText, { color: colors.primary }]}>+1</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.timerControlBtn, { borderColor: colors.border }]}
                      onPress={() => addTime(-60)}
                      disabled={timerSeconds < 60}
                    >
                      <Text
                        style={[
                          styles.timerControlText,
                          { color: timerSeconds < 60 ? colors.textSecondary : colors.primary },
                        ]}
                      >
                        -1
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </Animated.View>
        )}

        {/* Timer Options */}
        {!isTimerRunning && (
          <Animated.View style={[styles.timerOptions, { opacity: fadeAnim }]}>
            {detectedTime && (
              <View style={[styles.detectedTimeCard, { backgroundColor: colors.card }]}>
                <View style={[styles.detectedTimeDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.detectedTimeText, { color: colors.text }]}>
                  แนะนำ {Math.floor(detectedTime / 60)} นาที
                </Text>
              </View>
            )}

            {/* Quick Timer Grid */}
            <View style={styles.quickTimerGrid}>
              {[5, 10, 15, 30].map((minutes) => (
                <TouchableOpacity
                  key={minutes}
                  style={[styles.quickTimerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => startQuickTimer(minutes)}
                >
                  <Text style={[styles.quickTimerNumber, { color: colors.primary }]}>{minutes}</Text>
                  <Text style={[styles.quickTimerLabel, { color: colors.textSecondary }]}>นาที</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Smart Timer Button */}
            {detectedTime && (
              <TouchableOpacity
                style={[styles.smartTimerBtn, { backgroundColor: colors.primary }]}
                onPress={() => startTimer(detectedTime)}
              >
                <Ionicons name="sparkles-outline" size={18} color="white" />
                <Text style={styles.smartTimerText}>เริ่มจับเวลาอัตโนมัติ</Text>
              </TouchableOpacity>
            )}

            {/* Bottom Timer Options */}
            <View style={styles.bottomTimerOptions}>
              <TouchableOpacity
                style={[styles.bottomTimerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setCustomTimerModalVisible(true)}
              >
                <Ionicons name="create-outline" size={18} color={colors.primary} />
                <Text style={[styles.bottomTimerText, { color: colors.text }]}>ตั้งเวลาเอง</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.bottomTimerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={startStopwatch}
              >
                <Ionicons name="timer-outline" size={18} color={colors.primary} />
                <Text style={[styles.bottomTimerText, { color: colors.text }]}>นับเวลาขึ้น</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Decorative Corner Marks */}
        <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
        <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />
      </ScrollView>

      {/* Navigation */}
      <View style={[styles.navigation, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={[
            styles.navBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: currentStepIndex === 0 ? 0.4 : 1,
            },
          ]}
          onPress={goToPreviousStep}
          disabled={currentStepIndex === 0}
        >
          <Ionicons
            name="chevron-back"
            size={20}
            color={currentStepIndex === 0 ? colors.textSecondary : colors.primary}
          />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={goToNextStep}>
          <Text style={styles.nextBtnText}>{currentStepIndex === steps.length - 1 ? "เสร็จสิ้น" : "ถัดไป"}</Text>
          <Ionicons name="chevron-forward" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Custom Timer Modal */}
      <Modal
        visible={customTimerModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setCustomTimerModalVisible(false)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setCustomTimerModalVisible(false)}
          >
            <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
              <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>ตั้งเวลาเอง</Text>
                  <TouchableOpacity onPress={() => setCustomTimerModalVisible(false)} style={styles.modalCloseBtn}>
                    <Ionicons name="close" size={24} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.timeInputContainer}>
                  <View style={styles.timeInputGroup}>
                    <Text style={[styles.timeInputLabel, { color: colors.textSecondary }]}>นาที</Text>
                    <TextInput
                      style={[
                        styles.timeInput,
                        {
                          backgroundColor: colors.background,
                          color: colors.text,
                          borderColor: colors.border,
                        },
                      ]}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={colors.textSecondary}
                      value={customMinutes}
                      onChangeText={setCustomMinutes}
                      maxLength={3}
                    />
                  </View>

                  <Text style={[styles.timeSeparator, { color: colors.textSecondary }]}>:</Text>

                  <View style={styles.timeInputGroup}>
                    <Text style={[styles.timeInputLabel, { color: colors.textSecondary }]}>วินาที</Text>
                    <TextInput
                      style={[
                        styles.timeInput,
                        {
                          backgroundColor: colors.background,
                          color: colors.text,
                          borderColor: colors.border,
                        },
                      ]}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={colors.textSecondary}
                      value={customSeconds}
                      onChangeText={setCustomSeconds}
                      maxLength={2}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.modalStartBtn, { backgroundColor: colors.primary }]}
                  onPress={startCustomTimer}
                >
                  <Text style={styles.modalStartText}>เริ่มจับเวลา</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  menuName: {
    fontSize: 16,
    fontWeight: "300",
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  progressDots: {
    flexDirection: "row",
    gap: 6,
  },
  progressDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 30,
    paddingTop: 40,
    paddingBottom: 40,
  },
  stepNumberContainer: {
    width: 100,
    height: 100,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 50,
  },
  circle: {
    position: "absolute",
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 90,
    height: 90,
  },
  circle2: {
    width: 70,
    height: 70,
  },
  circle3: {
    width: 50,
    height: 50,
  },
  stepNumberCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: "300",
    color: "white",
    letterSpacing: 2,
  },
  stepContent: {
    alignItems: "center",
    marginBottom: 50,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 16,
  },
  stepText: {
    fontSize: 16,
    lineHeight: 28,
    textAlign: "center",
    fontWeight: "300",
    letterSpacing: 0.5,
  },
  timerDisplay: {
    marginBottom: 40,
  },
  timerCard: {
    padding: 40,
    borderRadius: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  timerBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timerBadgeText: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  timerText: {
    fontSize: 64,
    fontWeight: "200",
    letterSpacing: 8,
  },
  timerProgress: {
    width: "100%",
    marginTop: 30,
  },
  timerProgressBar: {
    width: "100%",
    height: 2,
    borderRadius: 1,
    overflow: "hidden",
  },
  timerProgressFill: {
    height: "100%",
  },
  timerControls: {
    flexDirection: "row",
    gap: 12,
    marginTop: 30,
  },
  timerControlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  timerControlText: {
    fontSize: 14,
    fontWeight: "400",
  },
  timerOptions: {
    gap: 20,
  },
  detectedTimeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: "center",
  },
  detectedTimeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  detectedTimeText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 1,
  },
  quickTimerGrid: {
    flexDirection: "row",
    gap: 12,
  },
  quickTimerBtn: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  quickTimerNumber: {
    fontSize: 24,
    fontWeight: "300",
    letterSpacing: 2,
  },
  quickTimerLabel: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 1,
    marginTop: 4,
  },
  smartTimerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 8,
  },
  smartTimerText: {
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 1,
    color: "white",
  },
  bottomTimerOptions: {
    flexDirection: "row",
    gap: 12,
  },
  bottomTimerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  bottomTimerText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  cornerTopLeft: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  navigation: {
    flexDirection: "row",
    paddingHorizontal: 30,
    paddingTop: 20,
    gap: 12,
  },
  navBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 24,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 2,
    color: "white",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlayTouchable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalContent: {
    width: width - 60,
    borderRadius: 8,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "300",
    letterSpacing: 3,
  },
  modalCloseBtn: {
    padding: 4,
  },
  timeInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  timeInputGroup: {
    alignItems: "center",
  },
  timeInputLabel: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 2,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  timeInput: {
    width: 100,
    height: 80,
    borderRadius: 8,
    fontSize: 36,
    fontWeight: "300",
    textAlign: "center",
    borderWidth: 1,
  },
  timeSeparator: {
    fontSize: 36,
    fontWeight: "300",
    marginHorizontal: 16,
    marginTop: 30,
  },
  modalStartBtn: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  modalStartText: {
    color: "white",
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 2,
  },
})

export default CookingModeScreen