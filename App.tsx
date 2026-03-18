import './global.css';
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Appearance, AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import * as QuickActions from 'expo-quick-actions';
import { useThemeStore } from './src/store/themeStore';
import { useExpenseStore } from './src/store/expenseStore';
import { useRecurringStore } from './src/store/recurringStore';
import { useCategoryStore } from './src/store/categoryStore';
import { syncCategoryStore } from './src/utils/categories';
import { processRecurring } from './src/utils/recurringUtils';
import { toISODateString } from './src/utils/formatters';
import RootNavigator from './src/navigation/RootNavigator';
import LockScreen from './src/components/LockScreen';
import { navigationRef } from './src/navigation/navigationRef';

function AppContent() {
  const [storeReady, setStoreReady] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const appLockType = useThemeStore((s) => s.appLockType);

  useEffect(() => {
    let expenseDone = useExpenseStore.persist.hasHydrated();
    let themeDone = useThemeStore.persist.hasHydrated();
    let recurringDone = useRecurringStore.persist.hasHydrated();
    let categoryDone = useCategoryStore.persist.hasHydrated();

    const checkReady = () => {
      if (expenseDone && themeDone && recurringDone && categoryDone) {
        // Sync category store into module-level state
        const { customCategories, categoryOrder } = useCategoryStore.getState();
        syncCategoryStore(customCategories, categoryOrder);

        // Subscribe to future category store changes
        useCategoryStore.subscribe(({ customCategories: c, categoryOrder: r }) =>
          syncCategoryStore(c, r)
        );

        // Process any due recurring templates
        const { templates, bumpNextDue } = useRecurringStore.getState();
        const { addExpense } = useExpenseStore.getState();
        processRecurring(templates, bumpNextDue, addExpense, toISODateString(new Date()));

        // Lock the app if app lock is enabled
        const { appLockEnabled } = useThemeStore.getState();
        if (appLockEnabled) setIsLocked(true);

        setStoreReady(true);
      }
    };

    const unsubExpense = useExpenseStore.persist.onFinishHydration(() => {
      expenseDone = true;
      checkReady();
    });

    const unsubTheme = useThemeStore.persist.onFinishHydration(() => {
      themeDone = true;
      checkReady();
    });

    const unsubRecurring = useRecurringStore.persist.onFinishHydration(() => {
      recurringDone = true;
      checkReady();
    });

    const unsubCategory = useCategoryStore.persist.onFinishHydration(() => {
      categoryDone = true;
      checkReady();
    });

    // Handle case where all stores were already hydrated before this effect ran
    checkReady();

    return () => {
      unsubExpense();
      unsubTheme();
      unsubRecurring();
      unsubCategory();
    };
  }, []);

  // Restore user's theme preference whenever it changes
  const themeScheme = useThemeStore((s) => s.colorScheme);
  useEffect(() => {
    if (themeScheme === 'light' || themeScheme === 'dark') {
      Appearance.setColorScheme(themeScheme);
    }
  }, [themeScheme]);

  // Lock on background
  useEffect(() => {
    if (!storeReady) return;
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        const { appLockEnabled } = useThemeStore.getState();
        if (appLockEnabled) setIsLocked(true);
      }
    });
    return () => subscription.remove();
  }, [storeReady]);

  // Quick Actions
  useEffect(() => {
    if (!storeReady) return;

    QuickActions.setItems([
      {
        id: 'add_expense',
        title: 'Add Expense',
        subtitle: 'Log a new transaction',
        icon: 'add',
      },
    ]);

    const subscription = QuickActions.addListener((action) => {
      if (action.id === 'add_expense' && navigationRef.isReady()) {
        navigationRef.navigate('AddExpense');
      }
    });

    // Handle launch via Quick Action (app was opened from shortcut)
    if (QuickActions.initial?.id === 'add_expense') {
      const tryNavigate = () => {
        if (navigationRef.isReady()) {
          navigationRef.navigate('AddExpense');
        } else {
          setTimeout(tryNavigate, 100);
        }
      };
      tryNavigate();
    }

    return () => subscription.remove();
  }, [storeReady]);

  if (!storeReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#0F0F0F',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color="#6C63FF" size="large" />
      </View>
    );
  }

  if (isLocked) {
    return <LockScreen lockType={appLockType} onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <>
      <StatusBar style="auto" />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppContent />
    </GestureHandlerRootView>
  );
}
