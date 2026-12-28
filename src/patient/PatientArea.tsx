import { AiSettings } from '../components/AiSettings';
import type { Tab } from '../components/Header';
import { findBookable, getActiveBookings, splitByTime, type BookingRequest } from '../core/booking';
import type { Test } from '../core/content';
import { ALL_SPECIALISTS, CHILD_SPECIALIST } from '../core/specialists';
import type { SavedData } from '../core/storage';
import type { PatientActions } from '../core/useAppData';
import { getAchievements } from '../core/wellness';
import { WellnessScreen, type WellnessSection } from '../wellness/WellnessScreen';
import { BookingScreen } from './BookingScreen';
import { HomeScreen } from './HomeScreen';
import { MyRequestsScreen } from './MyRequestsScreen';
import { SpecialistsScreen } from './SpecialistsScreen';
import { TestFlow } from './TestFlow';

// The open tab, plus the inner page on top of it, if any.
export type Route = {
  tab: Tab;
  wellnessSection?: WellnessSection;
  specialty?: string;
  test?: Test;
  booking?: BookingRequest;
};

type Props = {
  route: Route;
  data: SavedData;
  now: Date;
  actions: PatientActions;
  onAdView: (adId: number) => void;
  onAdClick: (adId: number) => void;
  onChangeRoute: (route: Route) => void; // opens or closes an inner page
  onOpenRoute: (route: Route) => void; // opens another tab from its start
};

export function PatientArea(props: Props) {
  const { route, data, now, actions, onAdView, onAdClick, onChangeRoute, onOpenRoute } = props;
  const { bookings, profile, ads } = data;
  const activeBookings = getActiveBookings(bookings);
  const myCases = data.cases.filter((item) => item.isMine);

  const openBooking = (booking: BookingRequest) => onChangeRoute({ ...route, booking });
  const closeInnerPage = () => onChangeRoute({ ...route, test: undefined, booking: undefined });
  const openHome = () => onOpenRoute({ tab: 'home' });
  const openRequests = () => onOpenRoute({ tab: 'requests' });

  if (route.test) {
    const specialty = route.test.isAboutChild ? CHILD_SPECIALIST : ALL_SPECIALISTS;
    return (
      <TestFlow
        baseTest={route.test}
        onExit={closeInnerPage}
        onFindSpecialist={() => onOpenRoute({ tab: 'specialists', specialty })}
        onSubmit={(draft) => {
          actions.submitCase(draft);
          openRequests();
        }}
      />
    );
  }

  const doctor = route.booking && findBookable(route.booking.doctorId, data);
  if (route.booking && doctor) {
    const { movedBookingId } = route.booking;
    return (
      <BookingScreen
        doctor={doctor}
        request={route.booking}
        bookings={bookings}
        now={now}
        onBack={closeInnerPage}
        onBook={(draft) => {
          actions.saveBooking(doctor, draft, movedBookingId);
          openRequests();
        }}
      />
    );
  }

  const advertsProps = { profile, ads, onBook: openBooking, onAdView, onAdClick };

  switch (route.tab) {
    case 'home':
      return (
        <HomeScreen
          {...advertsProps}
          tests={data.tests}
          nextVisit={splitByTime(activeBookings, now).upcoming.at(0)}
          now={now}
          onStart={(test) => onChangeRoute({ ...route, test })}
          onOpenVisits={openRequests}
          onOpenAiSettings={() => onOpenRoute({ tab: 'ai' })}
          onOpenWellness={(wellnessSection) => onOpenRoute({ tab: 'wellness', wellnessSection })}
        />
      );
    case 'wellness':
      return (
        <WellnessScreen
          initialSection={route.wellnessSection ?? 'diary'}
          moods={data.moods}
          doneTasks={data.doneTasks}
          achievements={getAchievements({
            moods: data.moods,
            done: data.doneTasks,
            testsSent: myCases.length,
            visits: activeBookings.length,
          })}
          now={now}
          onChangeTasks={actions.changeTasks}
          onSelectMood={actions.selectMood}
          onTakeTest={openHome}
        />
      );
    case 'specialists':
      return (
        <SpecialistsScreen
          {...advertsProps}
          bookings={activeBookings}
          favourites={data.favourites}
          initialSpecialty={route.specialty ?? ALL_SPECIALISTS}
          now={now}
          onToggleFavourite={actions.toggleFavourite}
        />
      );
    case 'requests':
      return (
        <MyRequestsScreen
          cases={[...myCases].reverse()}
          bookings={bookings}
          now={now}
          hasOtherData={[data.favourites, data.moods, data.doneTasks].some(
            (item) => Object.keys(item).length > 0,
          )}
          canMove={(booking) => findBookable(booking.doctorId, data) !== null}
          onMoveBooking={(booking) =>
            openBooking({ doctorId: booking.doctorId, movedBookingId: booking.id })
          }
          onCancelBooking={actions.cancelBooking}
          onDeleteAll={actions.deletePatientData}
        />
      );
    case 'ai':
      return <AiSettings />;
  }
}
