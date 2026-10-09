import { OpdRatingChart } from './dashboard-charts';
import VisitorOverviewChart from './visitor-overview-chart';
import { getDashboardData } from '@/lib/dashboard-data';

export default function DashboardClient() {
  const dashboard = getDashboardData({
    period: 'daily',
    opdId: '',
    serviceId: '',
    counterId: '',
    status: '',
  });

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
          Selamat datang, <span className="text-[#28665d]">Admin MPP</span>
        </h1>
      </header>

      <div className="grid items-stretch gap-7 xl:grid-cols-[minmax(0,1.65fr)_minmax(20rem,0.78fr)]">
        <VisitorOverviewChart />
        <OpdRatingChart data={dashboard.ratingsByOpd} />
      </div>
    </div>
  );
}
