import { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import CustomTabBar from './src/components/CustomTabBar';

// Screens
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AiGenerateMenu from './src/screens/AIGenerateMenu';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import FavoriteScreen from './src/screens/FavoriteScreen';
import AIRecipeDetail from './src/screens/AIRecipeDetail';
import DetailMenu from './src/screens/DetailMenu';
import IngredientsScreen from './src/screens/IngredientsScreen';
import CookingStepsScreen from './src/screens/CookingStepsScreen';
import CookingModeScreen from './src/screens/CookingModeScreen';

// Redux Hooks
import { useAuth, useTheme } from './src/hooks';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Tab Navigator สำหรับหน้าหลักของ App
function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="AIChef" component={AiGenerateMenu} />
      <Tab.Screen name="MyKitchen" component={FavoriteScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Navigation Component ที่มี Auth Guard
function Navigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#8B7355" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // ถ้า login แล้ว ให้เข้า Main App
          <>
            <Stack.Screen name="MainApp" component={MainTabs} />
            <Stack.Screen name="Favorite" component={FavoriteScreen} />
            <Stack.Screen name="AIRecipeDetail" component={AIRecipeDetail} />
            <Stack.Screen name="DetailMenu" component={DetailMenu} />
            <Stack.Screen name="Ingredients" component={IngredientsScreen} />
            <Stack.Screen name="CookingSteps" component={CookingStepsScreen} />
            <Stack.Screen name="CookingMode" component={CookingModeScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="MyRecipes" component={require('./src/screens/MyRecipesScreen').default} />
            <Stack.Screen name="CookingHistory" component={require('./src/screens/CookingHistoryScreen').default} />
            <Stack.Screen name="ShoppingList" component={require('./src/screens/ShoppingListScreen').default} />
            <Stack.Screen name="Collections" component={require('./src/screens/CollectionsScreen').default} />
            <Stack.Screen name="CollectionDetail" component={require('./src/screens/CollectionDetailScreen').default} />
            <Stack.Screen name="AddRecipe" component={require('./src/screens/AddRecipeScreen').default} />
            <Stack.Screen name="EditRecipe" component={require('./src/screens/EditRecipeScreen').default} />
            <Stack.Screen name="AddReview" component={require('./src/screens/AddReviewScreen').default} />
            <Stack.Screen name="Reviews" component={require('./src/screens/ReviewsScreen').default} />
          </>
        ) : (
          // ถ้ายัง login ให้แสดงหน้า Auth
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={SignUpScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{flex: 1}}>
        <SafeAreaProvider>
          <Navigation />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}
