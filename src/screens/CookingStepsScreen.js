import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../hooks';
import { useState, useEffect, useRef } from 'react';

const CookingStepsScreen = ({ route, navigation }) => {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { menuItem } = route.params;

    const [completedSteps, setCompletedSteps] = useState(new Set());
    
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const headerAnim = useRef(new Animated.Value(0)).current;
    const contentAnim = useRef(new Animated.Value(0)).current;
    const stepAnims = useRef([]).current;

    useEffect(() => {
        stepAnims.length = 0;
        if (menuItem.steps) {
            menuItem.steps.forEach((_, index) => {
                stepAnims[index] = new Animated.Value(0);
            });
        }
    }, [menuItem.steps?.length]);

    useEffect(() => {
        const loadProgress = async () => {
            try {
                const storageKey = `@cooking_progress_${menuItem.id || menuItem.name}`;
                const savedProgress = await AsyncStorage.getItem(storageKey);
                if (savedProgress !== null) {
                    const progressArray = JSON.parse(savedProgress);
                    setCompletedSteps(new Set(progressArray));
                }
            } catch (error) {
                console.log('Error loading progress:', error);
            }
        };
        loadProgress();
    }, [menuItem.id, menuItem.name]);

    useEffect(() => {
        const saveProgress = async () => {
            try {
                const storageKey = `@cooking_progress_${menuItem.id || menuItem.name}`;
                const progressArray = Array.from(completedSteps);
                await AsyncStorage.setItem(storageKey, JSON.stringify(progressArray));
            } catch (error) {
                console.log('Error saving progress:', error);
            }
        };
        if (completedSteps.size > 0 || menuItem.steps?.length > 0) {
            saveProgress();
        }
    }, [completedSteps, menuItem.id, menuItem.name]);

    useEffect(() => {
        Animated.sequence([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.parallel([
                Animated.timing(headerAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(contentAnim, {
                    toValue: 1,
                    duration: 700,
                    delay: 200,
                    useNativeDriver: true,
                }),
            ]),
        ]).start();

        const animations = stepAnims.map((anim, index) =>
            Animated.timing(anim, {
                toValue: 1,
                duration: 600,
                delay: 600 + index * 80,
                useNativeDriver: true,
            })
        );
        Animated.stagger(50, animations).start();
    }, []);

    const toggleStep = (index) => {
        const newCompleted = new Set(completedSteps);
        if (newCompleted.has(index)) {
            newCompleted.delete(index);
        } else {
            newCompleted.add(index);
        }
        setCompletedSteps(newCompleted);
    };

    const totalSteps = menuItem.steps?.length || 0;
    const completedCount = completedSteps.size;
    const progressPercentage = totalSteps > 0 ? (completedCount / totalSteps) * 100 : 0;

    const headerTranslateY = headerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-30, 0],
    });

    const contentTranslateY = contentAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [20, 0],
    });

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={colors.gradient}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Corner Decorations */}
            <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
            <View style={[styles.cornerTopRight, { borderColor: colors.border }]} />

            {/* Header */}
            <Animated.View
                style={[
                    styles.header,
                    { 
                        paddingTop: insets.top + 20,
                        opacity: headerAnim,
                        transform: [{ translateY: headerTranslateY }],
                    }
                ]}
            >
                <TouchableOpacity
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={20} color={colors.text} />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        วิธีการปรุง
                    </Text>
                    <View style={styles.headerDivider}>
                        <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
                        <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
                        <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
                    </View>
                </View>

                <View style={{ width: 40 }} />
            </Animated.View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 40 }
                ]}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View
                    style={{
                        opacity: contentAnim,
                        transform: [{ translateY: contentTranslateY }],
                    }}
                >
                    {/* Menu Title Section */}
                    <View style={styles.menuSection}>
                        <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
                        <Text style={[styles.menuLabel, { color: colors.textSecondary }]}>
                            เมนู
                        </Text>
                        <Text style={[styles.menuName, { color: colors.text }]}>
                            {menuItem.name}
                        </Text>
                        <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Progress Section */}
                    <View style={[styles.progressCard, { backgroundColor: colors.card }]}>
                        <View style={styles.progressHeader}>
                            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
                                ความคืบหน้า
                            </Text>
                            <View style={styles.progressCount}>
                                <Text style={[styles.progressNumber, { color: colors.primary }]}>
                                    {completedCount}
                                </Text>
                                <Text style={[styles.progressSeparator, { color: colors.textSecondary }]}>
                                    /
                                </Text>
                                <Text style={[styles.progressTotal, { color: colors.textSecondary }]}>
                                    {totalSteps}
                                </Text>
                            </View>
                        </View>

                        <View style={[styles.progressBarContainer, { backgroundColor: colors.inputBackground }]}>
                            <Animated.View
                                style={[
                                    styles.progressBar,
                                    {
                                        width: `${progressPercentage}%`,
                                        backgroundColor: colors.primary,
                                    }
                                ]}
                            />
                        </View>

                        <View style={[styles.progressDivider, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Steps Section */}
                    <View style={styles.stepsSection}>
                        <View style={styles.stepsSectionHeader}>
                            <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                                ขั้นตอน
                            </Text>
                            <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                        </View>

                        {menuItem.steps && menuItem.steps.length > 0 ? (
                            menuItem.steps.map((step, index) => {
                                const isCompleted = completedSteps.has(index);
                                const translateY = stepAnims[index]?.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [20, 0],
                                }) || 0;

                                return (
                                    <Animated.View
                                        key={index}
                                        style={{
                                            opacity: stepAnims[index] || 1,
                                            transform: [{ translateY }],
                                        }}
                                    >
                                        <TouchableOpacity
                                            onPress={() => toggleStep(index)}
                                            activeOpacity={0.8}
                                            style={[
                                                styles.stepItem,
                                                { backgroundColor: colors.card },
                                            ]}
                                        >
                                            <View style={styles.stepLeft}>
                                                <View style={styles.stepNumberContainer}>
                                                    {isCompleted ? (
                                                        <View style={[styles.stepCheckCircle, { backgroundColor: colors.primary }]}>
                                                            <Ionicons name="checkmark" size={16} color={colors.innerText} />
                                                        </View>
                                                    ) : (
                                                        <View style={[styles.stepNumberCircle, { borderColor: colors.border }]}>
                                                            <Text style={[styles.stepNumber, { color: colors.textSecondary }]}>
                                                                {String(index + 1).padStart(2, '0')}
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>

                                                <View style={styles.stepContent}>
                                                    <Text
                                                        style={[
                                                            styles.stepText,
                                                            { color: colors.text },
                                                            isCompleted && [styles.stepTextCompleted, { color: colors.textSecondary }],
                                                        ]}
                                                    >
                                                        {step}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={styles.stepRight}>
                                                <View style={[
                                                    styles.checkCircle,
                                                    { borderColor: isCompleted ? colors.primary : colors.border },
                                                    isCompleted && { backgroundColor: colors.primary + '15' }
                                                ]}>
                                                    {isCompleted && (
                                                        <View style={[styles.checkDot, { backgroundColor: colors.primary }]} />
                                                    )}
                                                </View>
                                            </View>
                                        </TouchableOpacity>

                                        {index < menuItem.steps.length - 1 && (
                                            <View style={[styles.stepDivider, { backgroundColor: colors.border }]} />
                                        )}
                                    </Animated.View>
                                );
                            })
                        ) : (
                            <View style={styles.emptyContainer}>
                                <View style={[styles.emptyCircle, { borderColor: colors.border }]}>
                                    <Ionicons name="book-outline" size={32} color={colors.textSecondary} />
                                </View>
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    ไม่มีข้อมูลขั้นตอน
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Completion Message */}
                    {completedCount === totalSteps && totalSteps > 0 && (
                        <View style={[styles.completionCard, { backgroundColor: colors.card }]}>
                            <View style={[styles.completionCircle, { backgroundColor: colors.primary + '15' }]}>
                                <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
                            </View>
                            <Text style={[styles.completionTitle, { color: colors.text }]}>
                                เสร็จสมบูรณ์
                            </Text>
                            <Text style={[styles.completionSubtitle, { color: colors.textSecondary }]}>
                                คุณได้ทำตามขั้นตอนครบถ้วนแล้ว
                            </Text>
                            <View style={[styles.completionDivider, { backgroundColor: colors.border }]} />
                        </View>
                    )}
                </Animated.View>
            </ScrollView>

            {/* Bottom Corner Decorations */}
            <View style={[styles.cornerBottomLeft, { borderColor: colors.border }]} />
            <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    // Corner Decorations
    cornerTopLeft: {
        position: 'absolute',
        top: 60,
        left: 20,
        width: 24,
        height: 24,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        zIndex: 1,
    },
    cornerTopRight: {
        position: 'absolute',
        top: 60,
        right: 20,
        width: 24,
        height: 24,
        borderTopWidth: 1,
        borderRightWidth: 1,
        zIndex: 1,
    },
    cornerBottomLeft: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        width: 24,
        height: 24,
        borderBottomWidth: 1,
        borderLeftWidth: 1,
    },
    cornerBottomRight: {
        position: 'absolute',
        bottom: 40,
        right: 20,
        width: 24,
        height: 24,
        borderBottomWidth: 1,
        borderRightWidth: 1,
    },
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingBottom: 24,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    headerCenter: {
        alignItems: 'center',
        gap: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '300',
        letterSpacing: 6,
        textTransform: 'uppercase',
    },
    headerDivider: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    headerDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
    },
    // Scroll View
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 8,
    },
    // Menu Section
    menuSection: {
        alignItems: 'center',
        marginBottom: 32,
        gap: 12,
    },
    menuDivider: {
        width: 60,
        height: 1,
    },
    menuLabel: {
        fontSize: 10,
        fontWeight: '400',
        letterSpacing: 3,
        textTransform: 'uppercase',
        marginTop: 8,
    },
    menuName: {
        fontSize: 24,
        fontWeight: '300',
        letterSpacing: 1,
        textAlign: 'center',
        lineHeight: 32,
        paddingHorizontal: 20,
    },
    // Progress Card
    progressCard: {
        borderRadius: 2,
        padding: 24,
        marginBottom: 40,
        borderWidth: 1,
        borderColor: 'rgba(139, 115, 85, 0.1)',
    },
    progressHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    progressLabel: {
        fontSize: 11,
        fontWeight: '400',
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    progressCount: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
    },
    progressNumber: {
        fontSize: 24,
        fontWeight: '300',
        letterSpacing: 1,
    },
    progressSeparator: {
        fontSize: 16,
        fontWeight: '300',
    },
    progressTotal: {
        fontSize: 16,
        fontWeight: '300',
    },
    progressBarContainer: {
        height: 2,
        borderRadius: 1,
        overflow: 'hidden',
        marginBottom: 20,
    },
    progressBar: {
        height: '100%',
        borderRadius: 1,
    },
    progressDivider: {
        height: 1,
        width: '100%',
    },
    // Steps Section
    stepsSection: {
        marginBottom: 32,
    },
    stepsSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
        gap: 16,
    },
    sectionLine: {
        flex: 1,
        height: 1,
    },
    sectionLabel: {
        fontSize: 10,
        fontWeight: '400',
        letterSpacing: 3,
        textTransform: 'uppercase',
    },
    // Step Item
    stepItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingVertical: 24,
        paddingHorizontal: 20,
    },
    stepLeft: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
        gap: 20,
    },
    stepNumberContainer: {
        paddingTop: 2,
    },
    stepNumberCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumber: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 1,
    },
    stepCheckCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepContent: {
        flex: 1,
        paddingTop: 4,
    },
    stepText: {
        fontSize: 15,
        fontWeight: '400',
        lineHeight: 26,
        letterSpacing: 0.3,
    },
    stepTextCompleted: {
        textDecorationLine: 'line-through',
        opacity: 0.5,
    },
    stepRight: {
        paddingTop: 6,
        marginLeft: 16,
    },
    checkCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    stepDivider: {
        height: 1,
        marginLeft: 76,
    },
    // Empty State
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        gap: 20,
    },
    emptyCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 13,
        fontWeight: '400',
        letterSpacing: 1,
    },
    // Completion Card
    completionCard: {
        alignItems: 'center',
        padding: 32,
        borderRadius: 2,
        borderWidth: 1,
        borderColor: 'rgba(139, 115, 85, 0.1)',
        marginTop: 8,
        gap: 16,
    },
    completionCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    completionTitle: {
        fontSize: 20,
        fontWeight: '300',
        letterSpacing: 4,
        textTransform: 'uppercase',
    },
    completionSubtitle: {
        fontSize: 13,
        fontWeight: '400',
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    completionDivider: {
        width: 60,
        height: 1,
        marginTop: 8,
    },
});

export default CookingStepsScreen;