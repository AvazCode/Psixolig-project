// DEMO: questions and thresholds are placeholders, not validated.
// Everything runs on this device, except the optional AI features (see src/ai.ts).

import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Ad } from './src/ads';
import type { Bookable, Booking } from './src/booking';
import { BookingScreen } from './src/BookingScreen';
import { APP_TITLE, type Test } from './src/content';
import { DoctorPanel, type DoctorActions } from './src/DoctorPanel';
import { ErrorBoundary } from './src/ErrorBoundary';
import { getNextId } from './src/logic';
import { MyRequestsScreen } from './src/MyRequestsScreen';
import { HomeScreen, SpecialistsScreen } from './src/PatientScreens';
import { INITIAL_DATA, loadData, saveData, type SavedData } from './src/storage';
import { TestFlow, type Submission } from './src/TestFlow';
import { BOTTOM_INSET, COLORS, PAGE_WIDTH, TOP_INSET, useIsWide } from './src/ui';

type Role = 'patient' | 'doctor';
type Tab = 'home' | 'specialists' | 'requests';

const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Bemor' },
  { id: 'doctor', label: 'Psixiatr' },
];

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Testlar' },
  { id: 'specialists', label: 'Mutaxassislar' },
  { id: 'requests', label: 'Arizalarim' },
];

export default function App() {
  return (
    <ErrorBoundary>
      <Main />
    </ErrorBoundary>
  );
}

function Main() {
  const isWide = useIsWide();
  const [role, setRole] = useState<Role>('patient');
  const [tab, setTab] = useState<Tab>('home');
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [bookingDoctor, setBookingDoctor] = useState<Bookable | null>(null);
  const [data, setData] = useState<SavedData | null>(null); // null until loaded
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    loadData().then((result) => {
      setData(result.data);
      if (result.hasProblem) setNotice("Saqlangan ma'lumotlarning bir qismi o'qilmadi.");
    });
  }, []);

  useEffect(() => {
    if (!data) return;
    saveData(data).then((isSaved) => {
      if (!isSaved) setNotice("Ma'lumot saqlanmadi: sahifa yopilsa, o'chib ketadi.");
    });
  }, [data]);

  if (!data) {
    return (
      <View style={[styles.root, styles.loading]}>
        <ActivityIndicator accessibilityLabel="Yuklanmoqda" color={COLORS.primary} size="large" />
      </View>
    );
  }
  const { cases, bookings } = data;

  // Always works on the latest data, so several changes in a row cannot overwrite each other.
  const update = (change: (current: SavedData) => Partial<SavedData>) => {
    setData((current) => current && { ...current, ...change(current) });
  };
  const updateAd = (adId: number, change: (ad: Ad) => Partial<Ad>) => {
    update(({ ads }) => ({
      ads: ads.map((ad) => (ad.id === adId ? { ...ad, ...change(ad) } : ad)),
    }));
  };

  const openTab = (next: Tab) => {
    setActiveTest(null);
    setBookingDoctor(null);
    setTab(next);
  };

  const submitCase = (submission: Submission) => {
    update((current) => ({
      cases: [...current.cases, { ...submission, id: getNextId(current.cases), isMine: true }],
    }));
    openTab('requests');
  };

  const addBooking = (booking: Omit<Booking, 'id'>) => {
    update((current) => ({
      bookings: [...current.bookings, { ...booking, id: getNextId(current.bookings) }],
    }));
    openTab('requests');
  };

  const cancelBooking = (bookingId: number) => {
    update((current) => ({ bookings: current.bookings.filter((item) => item.id !== bookingId) }));
  };

  // Removes only what this patient entered; the psychiatrist's tests and adverts stay.
  const deletePatientData = () => {
    update((current) => ({ cases: current.cases.filter((item) => !item.isMine), bookings: [] }));
  };

  const doctorActions: DoctorActions = {
    saveReview: (caseId, review) =>
      update((current) => ({
        cases: current.cases.map((item) => (item.id === caseId ? { ...item, review } : item)),
      })),
    saveTest: (test) =>
      update(({ tests }) => ({
        tests: tests.some((item) => item.id === test.id)
          ? tests.map((item) => (item.id === test.id ? test : item))
          : [...tests, test],
      })),
    deleteTest: (testId) =>
      update(({ tests }) => ({ tests: tests.filter((item) => item.id !== testId) })),
    saveAd: (draft, adId) => {
      if (adId !== null) updateAd(adId, () => draft);
      else {
        update(({ ads }) => ({
          ads: [...ads, { ...draft, id: getNextId(ads), isActive: true, views: 0, clicks: 0 }],
        }));
      }
    },
    toggleAd: (adId) => updateAd(adId, (ad) => ({ isActive: !ad.isActive })),
    deleteAd: (adId) => update(({ ads }) => ({ ads: ads.filter((ad) => ad.id !== adId) })),
    saveProfile: (profile) => update(() => ({ profile })),
    resetAll: () => {
      setActiveTest(null);
      setBookingDoctor(null);
      setData(INITIAL_DATA);
    },
  };

  const adProps = {
    profile: data.profile,
    ads: data.ads,
    onBook: setBookingDoctor,
    onAdView: (adId: number) => updateAd(adId, (ad) => ({ views: ad.views + 1 })),
    onAdClick: (adId: number) => updateAd(adId, (ad) => ({ clicks: ad.clicks + 1 })),
  };

  const renderPatient = () => {
    if (activeTest) {
      return (
        <TestFlow
          baseTest={activeTest}
          onExit={() => setActiveTest(null)}
          onSubmit={submitCase}
        />
      );
    }
    if (bookingDoctor) {
      return (
        <BookingScreen
          doctor={bookingDoctor}
          bookings={bookings}
          onBack={() => setBookingDoctor(null)}
          onBook={addBooking}
        />
      );
    }
    if (tab === 'specialists') return <SpecialistsScreen {...adProps} />;
    if (tab === 'requests') {
      return (
        <MyRequestsScreen
          cases={cases.filter((item) => item.isMine).reverse()}
          bookings={bookings}
          onCancelBooking={cancelBooking}
          onDeleteAll={deletePatientData}
        />
      );
    }
    return <HomeScreen {...adProps} tests={data.tests} onStart={setActiveTest} />;
  };

  const tabButtons = TABS.map((item) => {
    const isActive = tab === item.id;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        onPress={() => openTab(item.id)}
        style={[isWide ? styles.navItem : styles.tab, isActive && styles.tabActive]}
      >
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{item.label}</Text>
      </Pressable>
    );
  });

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.brand}>
            {APP_TITLE} <Text style={styles.brandDemo}>DEMO</Text>
          </Text>
          {isWide && role === 'patient' && <View style={styles.nav}>{tabButtons}</View>}
          <View style={styles.roles}>
            {ROLES.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: role === item.id }}
                onPress={() => setRole(item.id)}
                style={[styles.role, role === item.id && styles.roleActive]}
              >
                <Text style={[styles.roleText, role === item.id && styles.roleTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      {notice !== null && (
        <Pressable accessibilityRole="button" onPress={() => setNotice(null)} style={styles.notice}>
          <Text accessibilityRole="alert" style={styles.noticeText}>
            {notice} Yopish uchun bosing.
          </Text>
        </Pressable>
      )}

      {role === 'patient' ? (
        renderPatient()
      ) : (
        <DoctorPanel data={data} actions={doctorActions} />
      )}

      {!isWide && role === 'patient' && !activeTest && !bookingDoctor && (
        <View style={styles.tabs}>{tabButtons}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  loading: { alignItems: 'center', justifyContent: 'center' },
  notice: { padding: 12, backgroundColor: COLORS.dangerLight },
  noticeText: { fontSize: 14, textAlign: 'center', color: COLORS.danger },
  header: {
    paddingTop: TOP_INSET,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    width: '100%',
    maxWidth: PAGE_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  brand: { flexShrink: 1, fontSize: 17, fontWeight: '700', color: COLORS.text },
  brandDemo: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  nav: { flexDirection: 'row', gap: 4 },
  navItem: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10 },
  roles: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: COLORS.background },
  role: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 9 },
  roleActive: { backgroundColor: COLORS.primary },
  roleText: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  roleTextActive: { color: COLORS.white },
  tabs: {
    flexDirection: 'row',
    gap: 4,
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: BOTTOM_INSET,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 10 },
  tabActive: { backgroundColor: COLORS.primaryLight },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  tabTextActive: { color: COLORS.primary },
});
