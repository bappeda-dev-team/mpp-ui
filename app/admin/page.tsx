import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarRange,
  ChevronDown,
  ClipboardCheck,
  Download,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AdminVolumeChart } from '@/components/admin-volume-chart';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  agencies,
  getScenarioData,
  scenarioHref,
  type ScenarioSnapshot,
} from '@/lib/mpp-data';

const superAdminNavigation = [
  {
    label: 'Ringkasan lintas OPD',
    href: '/admin',
    icon: LayoutDashboard,
    active: true,
  },
  { label: 'Master OPD', href: '/admin#master-opd', icon: Building2 },
  { label: 'Role & hak akses', href: '/admin#akses', icon: KeyRound },
  { label: 'Pegawai & pengguna', href: '/admin#akun', icon: Users },
  {
    label: 'Verifikasi layanan',
    href: '/admin#verifikasi',
    icon: ClipboardCheck,
  },
] as const;

const roleSummary = [
  { name: 'Super Admin', scope: 'Seluruh OPD', members: 3 },
  { name: 'Admin OPD', scope: 'Satu OPD', members: 12 },
  { name: 'Operator', scope: 'Loket yang ditugaskan', members: 27 },
  { name: 'Warga', scope: 'Data dan pengajuan sendiri', members: 1842 },
] as const;

const verificationQueue = [
  {
    service: 'Perubahan Kartu Keluarga',
    agency: 'Disdukcapil',
    submitted: '08 Sep · 09.12',
    status: 'Perlu ditinjau',
  },
  {
    service: 'Konsultasi NIB',
    agency: 'DPMPTSP',
    submitted: '08 Sep · 08.46',
    status: 'Revisi diajukan',
  },
  {
    service: 'Validasi PBB',
    agency: 'Bapenda',
    submitted: '07 Sep · 15.28',
    status: 'Perlu ditinjau',
  },
] as const;

type AdminMetric = {
  label: string;
  value: string;
  detail: string;
  trend: string;
  icon: LucideIcon;
  positive: boolean;
};

function KpiCard({ metric }: { metric: AdminMetric }) {
  const Icon = metric.icon;
  const TrendIcon = metric.positive ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="gap-0 rounded-2xl py-0 shadow-none">
      <CardHeader className="border-b px-5 py-4">
        <CardTitle className="text-sm font-semibold">{metric.label}</CardTitle>
        <CardAction>
          <Icon className="size-5 text-muted-foreground" strokeWidth={1.7} />
        </CardAction>
      </CardHeader>
      <CardContent className="px-5 py-5">
        <p className="tabular text-4xl font-semibold tracking-[-0.045em] text-zinc-950">
          {metric.value}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <Badge
            variant="outline"
            className={
              metric.positive
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            }
          >
            <TrendIcon data-icon="inline-start" /> {metric.trend}
          </Badge>
          <span className="text-muted-foreground">{metric.detail}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function SuperAdminSidebar({ scenario }: { scenario: ScenarioSnapshot }) {
  return (
    <Sidebar collapsible="icon" className="border-r bg-[#f7f7f8]">
      <SidebarHeader className="gap-4 border-b p-4">
        <Link
          href={scenarioHref('/admin', scenario.id)}
          className="flex h-10 items-center gap-3 px-1 group-data-[collapsible=icon]:justify-center"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-zinc-950 text-white">
            <Landmark className="size-4.5" />
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block text-sm font-semibold text-zinc-950">
              MPP Wakanda
            </span>
            <span className="block text-xs text-zinc-500">Super Admin</span>
          </span>
        </Link>
        <div className="relative group-data-[collapsible=icon]:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <Input
            aria-label="Cari menu Super Admin"
            readOnly
            placeholder="Cari menu..."
            className="h-10 bg-white pl-9 shadow-none"
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="py-3">
        <SidebarGroup>
          <SidebarGroupLabel>Kontrol sistem</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {superAdminNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      render={
                        <Link href={scenarioHref(item.href, scenario.id)} />
                      }
                      isActive={'active' in item && item.active}
                      tooltip={item.label}
                      className="h-10 px-3"
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:p-2">
        <Card className="gap-3 rounded-xl py-4 shadow-none group-data-[collapsible=icon]:hidden">
          <CardHeader className="px-4">
            <CardTitle className="text-sm">Akses lintas instansi</CardTitle>
            <CardDescription>
              Konfigurasi pusat, verifikasi, dan laporan seluruh OPD.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4">
            <Badge variant="secondary">Super Admin</Badge>
          </CardContent>
        </Card>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function GlobalOverview({
  scenario,
  metrics,
}: {
  scenario: ScenarioSnapshot;
  metrics: AdminMetric[];
}) {
  const visitVolumes = [468, 332, 286, 241, 198, 174];
  const ratings = [4.82, 4.68, 4.74, 4.61, 4.77, 4.56];

  return (
    <div className="space-y-6">
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Ringkasan sistem"
      >
        {metrics.map((metric) => (
          <KpiCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-0 rounded-2xl py-0 shadow-none">
          <CardHeader className="border-b px-5 py-5 sm:px-6">
            <CardTitle>Kunjungan lintas OPD</CardTitle>
            <CardDescription>
              Perbandingan check-in dan layanan selesai hari ini.
            </CardDescription>
            <CardAction>
              <Button variant="outline" size="sm" className="h-9 px-3">
                Hari ini <ChevronDown data-icon="inline-end" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="px-3 pb-2 pt-4 sm:px-5">
            <div className="mb-2 flex items-center gap-5 px-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-zinc-900" /> Check-in
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-orange-500" /> Selesai
              </span>
            </div>
            <AdminVolumeChart data={scenario.volumeData} />
          </CardContent>
        </Card>

        <Card className="gap-0 rounded-2xl py-0 shadow-none">
          <CardHeader className="border-b px-5 py-5">
            <CardTitle>Kualitas pelayanan</CardTitle>
            <CardDescription>
              Agregat seluruh OPD pada periode aktif.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="tabular text-4xl font-semibold tracking-[-0.04em]">
                  4,72
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Rating rata-rata
                </p>
              </div>
              <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                +0,08 bulan ini
              </Badge>
            </div>
            <Progress value={94.4} className="mt-6">
              <ProgressLabel>Skor kepuasan</ProgressLabel>
              <ProgressValue />
            </Progress>
            <div className="mt-7 space-y-4 border-t pt-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">OPD memenuhi SLA</span>
                <strong>5 dari 6</strong>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Masukan masuk</span>
                <strong>86</strong>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Perlu tindak lanjut
                </span>
                <strong>7</strong>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="gap-0 rounded-2xl py-0 shadow-none">
        <CardHeader className="border-b px-5 py-5 sm:px-6">
          <CardTitle>Kinerja per OPD</CardTitle>
          <CardDescription>
            Volume pengunjung dan kualitas layanan seluruh instansi.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5 sm:pl-6">OPD</TableHead>
                <TableHead>Layanan</TableHead>
                <TableHead>Pengunjung</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="pr-5 text-right sm:pr-6">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agencies.map((agency, index) => {
                const disrupted = scenario.id === 'disruption' && index === 0;
                return (
                  <TableRow key={agency.id}>
                    <TableCell className="pl-5 font-medium sm:pl-6">
                      {agency.name}
                    </TableCell>
                    <TableCell>{agency.serviceCount}</TableCell>
                    <TableCell className="tabular">
                      {visitVolumes[index]}
                    </TableCell>
                    <TableCell className="tabular">
                      {ratings[index].toFixed(2).replace('.', ',')}
                    </TableCell>
                    <TableCell className="pr-5 text-right sm:pr-6">
                      <Badge
                        variant="outline"
                        className={
                          disrupted
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }
                      >
                        {disrupted ? 'Perlu perhatian' : 'Aktif'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function SuperAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = getScenarioData(query.scenario);
  const metrics: AdminMetric[] = [
    {
      label: 'OPD aktif',
      value: scenario.id === 'disruption' ? '5' : '6',
      detail: 'terhubung ke MPP',
      trend:
        scenario.id === 'disruption' ? '1 perlu perhatian' : 'seluruhnya aktif',
      icon: Building2,
      positive: scenario.id !== 'disruption',
    },
    {
      label: 'Layanan terpublikasi',
      value: scenario.id === 'disruption' ? '21' : '22',
      detail: '4 layanan prioritas',
      trend: '2 diperbarui',
      icon: ShieldCheck,
      positive: true,
    },
    {
      label: 'Akun petugas',
      value: '42',
      detail: '39 akun aktif',
      trend: '3 menunggu aktivasi',
      icon: Users,
      positive: false,
    },
    {
      label: 'Menunggu verifikasi',
      value: '3',
      detail: 'pengajuan layanan',
      trend: 'tertua 18 jam',
      icon: ClipboardCheck,
      positive: false,
    },
  ];

  return (
    <div className="admin-dashboard min-h-dvh bg-white text-zinc-950">
      <SidebarProvider
        style={{ '--sidebar-width': '17rem' } as React.CSSProperties}
      >
        <SuperAdminSidebar scenario={scenario} />
        <SidebarInset id="main-content" className="min-w-0 bg-white">
          <header className="flex h-16 items-center justify-between border-b px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="size-9" />
              <span className="h-5 w-px bg-border" />
              <Button
                variant="ghost"
                className="hidden gap-2 px-2 sm:inline-flex"
              >
                <span className="size-2.5 rounded-full bg-emerald-500" /> Semua
                OPD
                <ChevronDown data-icon="inline-end" />
              </Button>
              <span className="text-sm font-semibold sm:hidden">
                Super Admin
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Cari">
                <Search />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifikasi"
                className="relative"
              >
                <Bell />
                <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-red-500" />
              </Button>
              <div className="ml-2 border-l pl-3">
                <Avatar>
                  <AvatarFallback className="bg-zinc-900 text-xs text-white">
                    SA
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          <div className="p-4 pb-32 sm:p-6 sm:pb-32 lg:p-8 lg:pb-32">
            <div className="mx-auto max-w-400 space-y-10">
              <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Super Admin · {scenario.updatedAt}
                  </p>
                  <h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em]">
                    Kendali MPP lintas OPD
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    Pantau kinerja seluruh instansi, kelola akses, dan
                    verifikasi layanan sebelum dipublikasikan.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" className="h-10 px-3">
                    <CalendarRange data-icon="inline-start" /> 8 Sep 2026
                  </Button>
                  <Button variant="outline" className="h-10 px-3">
                    <Download data-icon="inline-start" /> Ekspor
                  </Button>
                </div>
              </section>

              <GlobalOverview scenario={scenario} metrics={metrics} />

              <section id="master-opd" className="scroll-mt-6">
                <Card className="gap-0 rounded-2xl py-0 shadow-none">
                  <CardHeader className="border-b px-5 py-5">
                    <CardTitle>Master OPD</CardTitle>
                    <CardDescription>
                      Instansi yang tampil pada portal warga dan cakupan
                      layanannya.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
                    {agencies.map((agency) => (
                      <Card key={agency.id} size="sm" className="shadow-none">
                        <CardHeader>
                          <CardTitle>{agency.name}</CardTitle>
                          <CardDescription>
                            {agency.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                          <Badge variant="secondary">
                            {agency.serviceCount} layanan
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Detail ${agency.name}`}
                          >
                            <ArrowUpRight />
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              </section>

              <section
                id="akses"
                className="grid scroll-mt-6 gap-5 xl:grid-cols-2"
              >
                <Card className="gap-0 rounded-2xl py-0 shadow-none">
                  <CardHeader className="border-b px-5 py-5">
                    <CardTitle>Role & hak akses</CardTitle>
                    <CardDescription>
                      Batas akses setiap jenis pengguna sistem.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="divide-y px-5">
                    {roleSummary.map((role) => (
                      <div
                        key={role.name}
                        className="flex items-center justify-between gap-4 py-4"
                      >
                        <div>
                          <p className="text-sm font-medium">{role.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {role.scope}
                          </p>
                        </div>
                        <Badge variant="secondary">{role.members} akun</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card
                  id="akun"
                  className="scroll-mt-6 gap-0 rounded-2xl py-0 shadow-none"
                >
                  <CardHeader className="border-b px-5 py-5">
                    <CardTitle>Pegawai & pengguna</CardTitle>
                    <CardDescription>
                      Status akun internal yang membutuhkan tindakan.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        ['39', 'Aktif'],
                        ['3', 'Menunggu'],
                        ['1', 'Dinonaktifkan'],
                      ].map(([value, label]) => (
                        <div key={label} className="rounded-xl bg-zinc-50 p-4">
                          <p className="tabular text-2xl font-semibold">
                            {value}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {label}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 flex items-start gap-3 border-t pt-5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
                        <UserCog className="size-4.5" />
                      </span>
                      <div>
                        <p className="text-sm font-medium">
                          3 akun Admin OPD menunggu aktivasi
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Periksa OPD asal dan surat penugasan sebelum memberi
                          akses.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>

              <section id="verifikasi" className="scroll-mt-6">
                <Card className="gap-0 rounded-2xl py-0 shadow-none">
                  <CardHeader className="border-b px-5 py-5">
                    <CardTitle>Verifikasi layanan</CardTitle>
                    <CardDescription>
                      Perubahan layanan dari Admin OPD yang belum
                      dipublikasikan.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="px-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="pl-5 sm:pl-6">
                            Layanan
                          </TableHead>
                          <TableHead>OPD</TableHead>
                          <TableHead>Diajukan</TableHead>
                          <TableHead className="pr-5 text-right sm:pr-6">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {verificationQueue.map((item) => (
                          <TableRow key={item.service}>
                            <TableCell className="pl-5 font-medium sm:pl-6">
                              {item.service}
                            </TableCell>
                            <TableCell>{item.agency}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {item.submitted}
                            </TableCell>
                            <TableCell className="pr-5 text-right sm:pr-6">
                              <Badge
                                variant="outline"
                                className="border-amber-200 bg-amber-50 text-amber-700"
                              >
                                {item.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </section>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
