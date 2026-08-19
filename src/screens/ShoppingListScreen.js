import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, Animated, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks';
import { useShoppingList } from '../hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState, useRef, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ShoppingListScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { shoppingLists, loading, toggleItemCheck, deleteShoppingListItem, deleteShoppingListFull, clearCheckedItemsFromList, fetchShoppingLists } = useShoppingList();
    const [expandedLists, setExpandedLists] = useState({});
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useFocusEffect(
        useCallback(() => {
            // Reset animations
            fadeAnim.setValue(0);
            slideAnim.setValue(30);

            // Fetch data
            fetchShoppingLists();

            // Start animations
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 800,
                    useNativeDriver: true,
                })
            ]).start();

            // Cleanup when screen loses focus
            return () => {
                fadeAnim.setValue(0);
                slideAnim.setValue(30);
            };
        }, [fetchShoppingLists])
    );

    const toggleListExpansion = (listId) => {
        LayoutAnimation.configureNext({
            duration: 400,
            create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
            update: { type: LayoutAnimation.Types.easeInEaseOut },
            delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity }
        });
        setExpandedLists(prev => ({
            ...prev,
            [listId]: !prev[listId]
        }));
    };

    const handleDeleteItem = (listId, itemId, itemName) => {
        Alert.alert(
            'ลบรายการ',
            `ต้องการลบ "${itemName}" หรือไม่?`,
            [
                { text: 'ยกเลิก', style: 'cancel' },
                {
                    text: 'ลบ',
                    style: 'destructive',
                    onPress: async () => {
                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                        await deleteShoppingListItem(listId, itemId);
                    },
                },
            ]
        );
    };

    const handleDeleteList = (listId, recipeName) => {
        Alert.alert(
            'ลบรายการทั้งหมด',
            `ต้องการลบรายการ "${recipeName}" หรือไม่?`,
            [
                { text: 'ยกเลิก', style: 'cancel' },
                {
                    text: 'ลบ',
                    style: 'destructive',
                    onPress: async () => {
                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                        await deleteShoppingListFull(listId);
                    },
                },
            ]
        );
    };

    const handleClearChecked = (listId) => {
        Alert.alert(
            'ล้างรายการที่เสร็จแล้ว',
            'ต้องการลบรายการที่เลือกแล้วหรือไม่?',
            [
                { text: 'ยกเลิก', style: 'cancel' },
                {
                    text: 'ล้าง',
                    style: 'destructive',
                    onPress: async () => {
                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                        await clearCheckedItemsFromList(listId);
                    },
                },
            ]
        );
    };

    const renderItem = ({ item: list, index }) => {
        const isExpanded = expandedLists[list.id] === true;
        const checkedCount = list.items.filter(item => item.checked).length;
        const totalCount = list.items.length;
        const progress = totalCount > 0 ? checkedCount / totalCount : 0;
        const isComplete = progress === 1;

        return (
            <Animated.View style={{
                marginHorizontal: 24,
                marginBottom: 32,
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
            }}>
                {/* Decorative corner marks */}
                <View style={{
                    position: 'absolute',
                    top: -8,
                    left: -8,
                    width: 20,
                    height: 20,
                    borderTopWidth: 1,
                    borderLeftWidth: 1,
                    borderColor: colors.border,
                }} />
                <View style={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    width: 20,
                    height: 20,
                    borderTopWidth: 1,
                    borderRightWidth: 1,
                    borderColor: colors.border,
                }} />

                <View style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    overflow: 'hidden',
                }}>
                    {/* Header */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => toggleListExpansion(list.id)}
                    >
                        <View style={{ padding: 28 }}>
                            {/* Title with decorative dots */}
                            <View style={{ alignItems: 'center', marginBottom: 20 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary, marginRight: 8 }} />
                                    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary, marginRight: 8 }} />
                                    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary }} />
                                </View>
                                <Text style={{
                                    fontSize: 20,
                                    fontWeight: '300',
                                    color: colors.text,
                                    letterSpacing: 3,
                                    textAlign: 'center',
                                }}>
                                    {list.recipeName.toUpperCase()}
                                </Text>
                            </View>

                            {/* Progress indicator with concentric circles */}
                            <View style={{ alignItems: 'center', marginVertical: 24 }}>
                                <View style={{ width: 100, height: 100, justifyContent: 'center', alignItems: 'center' }}>
                                    {/* Outer circle */}
                                    <View style={{
                                        position: 'absolute',
                                        width: 100,
                                        height: 100,
                                        borderRadius: 50,
                                        borderWidth: 1,
                                        borderColor: colors.border,
                                    }} />
                                    {/* Middle circle */}
                                    <View style={{
                                        position: 'absolute',
                                        width: 70,
                                        height: 70,
                                        borderRadius: 35,
                                        borderWidth: 1,
                                        borderColor: isComplete ? colors.success : colors.primary,
                                    }} />
                                    {/* Inner circle */}
                                    <View style={{
                                        width: 50,
                                        height: 50,
                                        borderRadius: 25,
                                        backgroundColor: isComplete ? colors.success : colors.primary,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}>
                                        <Text style={{
                                            fontSize: 16,
                                            fontWeight: '300',
                                            color: colors.innerText,
                                            letterSpacing: 1,
                                        }}>
                                            {checkedCount}/{totalCount}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Status text */}
                            <View style={{ alignItems: 'center', marginBottom: 20 }}>
                                <Text style={{
                                    fontSize: 10,
                                    fontWeight: '400',
                                    letterSpacing: 2,
                                    color: colors.textSecondary,
                                }}>
                                    {isComplete ? 'COMPLETED' : 'IN PROGRESS'}
                                </Text>
                            </View>

                            {/* Action buttons */}
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 32 }}>
                                <TouchableOpacity
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        handleDeleteList(list.id, list.recipeName);
                                    }}
                                    style={{ alignItems: 'center' }}
                                >
                                    <View style={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: 20,
                                        borderWidth: 1,
                                        borderColor: colors.border,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginBottom: 8,
                                    }}>
                                        <Ionicons name="trash-outline" size={16} color={colors.textSecondary} />
                                    </View>
                                    <Text style={{
                                        fontSize: 9,
                                        letterSpacing: 1,
                                        color: colors.textSecondary,
                                    }}>
                                        DELETE
                                    </Text>
                                </TouchableOpacity>

                                <View style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 25,
                                    borderWidth: 1,
                                    borderColor: colors.primary,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>
                                    <Ionicons
                                        name={isExpanded ? "chevron-up" : "chevron-down"}
                                        size={20}
                                        color={colors.primary}
                                    />
                                </View>

                                {checkedCount > 0 && (
                                    <TouchableOpacity
                                        onPress={(e) => {
                                            e.stopPropagation();
                                            handleClearChecked(list.id);
                                        }}
                                        style={{ alignItems: 'center' }}
                                    >
                                        <View style={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: 20,
                                            borderWidth: 1,
                                            borderColor: colors.border,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginBottom: 8,
                                        }}>
                                            <Ionicons name="checkmark-done-outline" size={16} color={colors.textSecondary} />
                                        </View>
                                        <Text style={{
                                            fontSize: 9,
                                            letterSpacing: 1,
                                            color: colors.textSecondary,
                                        }}>
                                            CLEAR
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Items list */}
                    {isExpanded && (
                        <View style={{
                            borderTopWidth: 1,
                            borderTopColor: colors.border,
                            paddingHorizontal: 28,
                            paddingVertical: 24,
                        }}>
                            {list.items.map((item, itemIndex) => (
                                <View key={`${list.id}-${item.id || itemIndex}`}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                            toggleItemCheck(list.id, item.id);
                                        }}
                                        activeOpacity={0.7}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            paddingVertical: 20,
                                        }}
                                    >
                                        {/* Minimal checkbox */}
                                        <View style={{
                                            width: 24,
                                            height: 24,
                                            borderRadius: 12,
                                            borderWidth: 1,
                                            borderColor: item.checked ? colors.primary : colors.border,
                                            backgroundColor: item.checked ? colors.primary + '10' : 'transparent',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginRight: 20,
                                        }}>
                                            {item.checked && (
                                                <View style={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: 4,
                                                    backgroundColor: colors.primary,
                                                }} />
                                            )}
                                        </View>

                                        {/* Item content */}
                                        <View style={{ flex: 1 }}>
                                            <Text style={{
                                                fontSize: 15,
                                                fontWeight: '300',
                                                color: item.checked ? colors.textSecondary : colors.text,
                                                textDecorationLine: item.checked ? 'line-through' : 'none',
                                                letterSpacing: 1,
                                                marginBottom: item.quantity ? 6 : 0,
                                            }}>
                                                {item.name}
                                            </Text>
                                            {item.quantity && (
                                                <Text style={{
                                                    fontSize: 11,
                                                    color: colors.textSecondary,
                                                    fontWeight: '300',
                                                    letterSpacing: 0.5,
                                                }}>
                                                    {item.quantity} {item.unit}
                                                </Text>
                                            )}
                                        </View>

                                        {/* Delete button */}
                                        <TouchableOpacity
                                            onPress={(e) => {
                                                e.stopPropagation();
                                                handleDeleteItem(list.id, item.id, item.name);
                                            }}
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: 16,
                                                borderWidth: 1,
                                                borderColor: colors.border,
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginLeft: 16,
                                            }}
                                        >
                                            <Ionicons name="close" size={14} color={colors.textSecondary} />
                                        </TouchableOpacity>
                                    </TouchableOpacity>

                                    {/* Divider */}
                                    {itemIndex < list.items.length - 1 && (
                                        <View style={{
                                            height: 1,
                                            backgroundColor: colors.border,
                                            opacity: 0.3,
                                        }} />
                                    )}
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                {/* Bottom decorative corner marks */}
                <View style={{
                    position: 'absolute',
                    bottom: -8,
                    left: -8,
                    width: 20,
                    height: 20,
                    borderBottomWidth: 1,
                    borderLeftWidth: 1,
                    borderColor: colors.border,
                }} />
                <View style={{
                    position: 'absolute',
                    bottom: -8,
                    right: -8,
                    width: 20,
                    height: 20,
                    borderBottomWidth: 1,
                    borderRightWidth: 1,
                    borderColor: colors.border,
                }} />
            </Animated.View>
        );
    };

    if (loading && shoppingLists.length === 0) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.background
            }}>
                <View style={{ alignItems: 'center' }}>
                    {/* Concentric loading circles */}
                    <View style={{ width: 80, height: 80, justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
                        <View style={{
                            position: 'absolute',
                            width: 80,
                            height: 80,
                            borderRadius: 40,
                            borderWidth: 1,
                            borderColor: colors.border,
                        }} />
                        <View style={{
                            position: 'absolute',
                            width: 60,
                            height: 60,
                            borderRadius: 30,
                            borderWidth: 1,
                            borderColor: colors.primary,
                            opacity: 0.5,
                        }} />
                        <ActivityIndicator size="small" color={colors.primary} />
                    </View>
                    <Text style={{
                        fontSize: 10,
                        letterSpacing: 2,
                        color: colors.textSecondary,
                    }}>
                        LOADING
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
            
                {/* Minimal header */}
                <View style={{
                    paddingTop: insets.top + 24,
                    paddingBottom: 32,
                    paddingHorizontal: 24,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                borderWidth: 1,
                                borderColor: colors.border,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Ionicons name="arrow-back" size={18} color={colors.text} />
                        </TouchableOpacity>

                        {shoppingLists.length > 0 && (
                            <View style={{
                                paddingHorizontal: 16,
                                paddingVertical: 8,
                                borderWidth: 1,
                                borderColor: colors.border,
                                borderRadius: 20,
                            }}>
                                <Text style={{
                                    fontSize: 10,
                                    fontWeight: '400',
                                    color: colors.textSecondary,
                                    letterSpacing: 1.5,
                                }}>
                                    {shoppingLists.length} LISTS
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={{ alignItems: 'center' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary, marginRight: 8 }} />
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary, marginRight: 8 }} />
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary }} />
                        </View>
                        <Text style={{
                            fontSize: 24,
                            fontWeight: '200',
                            letterSpacing: 8,
                            color: colors.text,
                        }}>
                            รายการซื้อของ
                        </Text>
                    </View>
                </View>

                {/* Content */}
                {shoppingLists.length === 0 ? (
                    <View style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 40,
                    }}>
                        {/* Empty state with concentric circles */}
                        <View style={{ width: 120, height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 40 }}>
                            <View style={{
                                position: 'absolute',
                                width: 120,
                                height: 120,
                                borderRadius: 60,
                                borderWidth: 1,
                                borderColor: colors.border,
                            }} />
                            <View style={{
                                position: 'absolute',
                                width: 90,
                                height: 90,
                                borderRadius: 45,
                                borderWidth: 1,
                                borderColor: colors.border,
                                opacity: 0.6,
                            }} />
                            <View style={{
                                width: 60,
                                height: 60,
                                borderRadius: 30,
                                backgroundColor: colors.primary,
                                opacity: 0.1,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}>
                                <Ionicons name="cart-outline" size={32} color={colors.primary} />
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textSecondary, marginRight: 8 }} />
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textSecondary, marginRight: 8 }} />
                            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textSecondary }} />
                        </View>

                        <Text style={{
                            fontSize: 18,
                            fontWeight: '300',
                            color: colors.text,
                            marginBottom: 12,
                            textAlign: 'center',
                            letterSpacing: 2,
                        }}>
                            ยังไม่มีรายการ
                        </Text>
                        <Text style={{
                            fontSize: 12,
                            color: colors.textSecondary,
                            textAlign: 'center',
                            lineHeight: 20,
                            fontWeight: '300',
                            letterSpacing: 0.5,
                        }}>
                            โปรดเพิ่มรายการซื้อวัตถุดิบของคุณ
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={shoppingLists}
                        renderItem={renderItem}
                        keyExtractor={(item, index) => item.id || `list-${index}`}
                        contentContainerStyle={{
                            paddingTop: 32,
                            paddingBottom: 100,
                        }}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            
        </View>
    );
};

export default ShoppingListScreen;