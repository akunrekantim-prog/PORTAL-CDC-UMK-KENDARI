import React from 'react';
import EventCardLayout from './ui/EventCardLayout';
import { KontenKarir } from '../../types';

export default function Seminar({ konten = [], initialEventId }: { konten?: KontenKarir[]; initialEventId?: string | null }) {
  return (
    <div id="layanan-seminar">
      <EventCardLayout
        category="seminar"
        pageTitle="Seminar Sukses Berkarir"
        subtitle="Ikuti seminar wawasan karir nasional, peluang Beasiswa, hingga persiapan Rekrutmen Bersama BUMN & Industri."
        events={[]}
        kontenEvents={konten}
        initialEventId={initialEventId}
      />
    </div>
  );
}
