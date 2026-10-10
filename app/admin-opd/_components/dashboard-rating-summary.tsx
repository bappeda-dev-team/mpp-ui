'use client';

import { useMemo, useState } from 'react';
import RatingSummaryChart, {
  type RatingSummaryMode,
} from '@/app/admin-opd/_components/rating-summary-chart';
import { customerReviews } from '@/app/admin-opd/_lib/rating-masukan';

export default function DashboardRatingSummary() {
  const [mode, setMode] = useState<RatingSummaryMode>('service');
  const [selection, setSelection] = useState('all');

  const options = useMemo(
    () =>
      Array.from(
        new Set(
          customerReviews.map((review) =>
            mode === 'service' ? review.service : review.agency,
          ),
        ),
      ).sort((first, second) => first.localeCompare(second, 'id')),
    [mode],
  );

  const reviews = useMemo(
    () =>
      customerReviews.filter(
        (review) =>
          selection === 'all' ||
          (mode === 'service'
            ? review.service === selection
            : review.agency === selection),
      ),
    [mode, selection],
  );

  return (
    <RatingSummaryChart
      mode={mode}
      selection={selection}
      options={options}
      reviews={reviews}
      onModeChange={(nextMode) => {
        setMode(nextMode);
        setSelection('all');
      }}
      onSelectionChange={setSelection}
    />
  );
}
