import { AdCard } from '../components/AdCard';
import type { Ad } from '../core/ads';
import { getAdDoctorId, type BookingRequest } from '../core/booking';
import type { Profile } from '../core/content';

export type AdvertsProps = {
  profile: Profile;
  ads: Ad[];
  onBook: (request: BookingRequest) => void;
  onAdView: (adId: number) => void;
  onAdClick: (adId: number) => void;
};

// The owner's own card first, then the paid adverts for this page.
export function Adverts({ profile, ads, onBook, onAdView, onAdClick }: AdvertsProps) {
  return (
    <>
      <AdCard
        advertiser={profile.name}
        specialty={profile.role}
        text={profile.details}
        onBook={() => onBook({ doctorId: profile.id })}
      />
      {ads.map((ad) => (
        <AdCard
          key={ad.id}
          advertiser={ad.advertiser}
          specialty={`${ad.specialty}, ${ad.city}`}
          text={ad.text}
          phone={ad.phone}
          onView={() => onAdView(ad.id)}
          onBook={() => {
            onAdClick(ad.id);
            onBook({ doctorId: getAdDoctorId(ad) });
          }}
        />
      ))}
    </>
  );
}
