// DEMO: questions and thresholds are placeholders, not validated.
// Everything runs on this device, except the optional AI features (see src/core/ai.ts).

import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { BottomTabs, Header, type Role, type Tab } from './src/components/Header';
import { COLORS, useIsWide } from './src/components/ui';
import { BACK_LEVEL, useBack } from './src/core/back';
import { useAppData } from './src/core/useAppData';
import { useNow } from './src/core/useNow';
import { DoctorPanel } from './src/doctor/DoctorPanel';
import { PatientArea, type Route } from './src/patient/PatientArea';

export default function App() {
  return (
    <ErrorBoundary>
      <Main />
    </ErrorBoundary>
  );
}

function Main() {
  const isWide = useIsWide();
  const now = useNow();
  const { data, notice, dismissNotice, patientActions, doctorActions } = useAppData();
  const [role, setRole] = useState<Role>('patient');
  const [route, setRoute] = useState<Route>({ tab: 'home' });
  // Changes on every menu press, so pressing the open tab also leaves its inner page.
  const [visit, setVisit] = useState(0);

  const openRoute = (next: Route) => {
    setRoute(next);
    setVisit((current) => current + 1);
  };
  const openTab = (tab: Tab) => openRoute({ tab });
  const openHome = () => {
    setRole('patient');
    openTab('home');
  };

  // Fallback for screens without a back button of their own: return to the home page.
  const isInnerPage = Boolean(route.test || route.booking || route.isAiSettings);
  const isHome = role === 'patient' && route.tab === 'home' && !isInnerPage;
  useBack(isHome ? null : openHome, BACK_LEVEL.app);

  if (!data) {
    return (
      <View style={[styles.root, styles.loading]}>
        <ActivityIndicator accessibilityLabel="Yuklanmoqda" color={COLORS.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Header
        role={role}
        tab={route.tab}
        hasTabs={isWide && role === 'patient'}
        onOpenHome={openHome}
        onOpenTab={openTab}
        onChangeRole={setRole}
      />

      {notice !== null && (
        <Pressable accessibilityRole="button" onPress={dismissNotice} style={styles.notice}>
          <Text accessibilityRole="alert" style={styles.noticeText}>
            {notice} Yopish uchun bosing.
          </Text>
        </Pressable>
      )}

      {role === 'patient' ? (
        <PatientArea
          key={visit}
          route={route}
          data={data}
          now={now}
          actions={patientActions}
          onAdView={doctorActions.countAdView}
          onAdClick={doctorActions.countAdClick}
          onChangeRoute={setRoute}
          onOpenRoute={openRoute}
        />
      ) : (
        <DoctorPanel data={data} now={now} actions={doctorActions} />
      )}

      {!isWide && role === 'patient' && <BottomTabs tab={route.tab} onOpenTab={openTab} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  loading: { alignItems: 'center', justifyContent: 'center' },
  notice: { padding: 12, backgroundColor: COLORS.dangerLight },
  noticeText: { fontSize: 14, textAlign: 'center', color: COLORS.danger },
});
