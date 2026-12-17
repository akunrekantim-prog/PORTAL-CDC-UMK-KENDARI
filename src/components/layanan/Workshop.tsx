import React from 'react';
import EventCardLayout from './ui/EventCardLayout';
import { KontenKarir } from '../../types';

export default function Workshop({ konten = [], initialEventId }: { konten?: KontenKarir[]; initialEventId?: string | null }) {
  return (
    <div id="layanan-workshop">
      <EventCardLayout
        category="workshop"
        pageTitle="Workshop Pengembangan Karir"
        subtitle="Pelajari keterampilan teknis dan praktis langsung dari praktisi industri untuk meningkatkan daya saing karir Anda."
        events={[]}
        kontenEvents={konten}
        initialEventId={initialEventId}
      />
    </div>
  );
}
