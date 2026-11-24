import assert from 'node:assert/strict';
import test from 'node:test';
import {
  decideManagedService,
  initialManagedServiceCatalog,
  isManagedServiceCatalog,
  migrateLegacyServiceCatalog,
  removeManagedServices,
  saveManagedService,
} from '../lib/managed-service-catalog.ts';
import { validateServiceForm } from '../lib/service-form.ts';
import { procedureText } from '../lib/standard-procedure.ts';
import {
  initialServiceTypes,
  mergeServiceTypeDefaults,
} from '../lib/service-types.ts';

const service = initialManagedServiceCatalog.services[0];
const standards = initialManagedServiceCatalog.standards.filter(
  (item) => item.serviceId === service.id,
);
const schedules = initialManagedServiceCatalog.schedules.filter(
  (item) => item.serviceId === service.id,
);

test('Super Admin mengubah layanan tanpa memasukkannya ulang ke antrean', () => {
  const pendingEdit = saveManagedService(
    initialManagedServiceCatalog,
    { ...service, description: 'Diperbarui oleh Super Admin' },
    standards,
    schedules,
    'super-admin',
  );
  assert.equal(pendingEdit.statuses[service.id], 'pending');
  assert.equal(
    pendingEdit.services.find((item) => item.id === service.id).description,
    'Diperbarui oleh Super Admin',
  );
  const approved = decideManagedService(pendingEdit, service.id, 'approved');
  const approvedEdit = saveManagedService(
    approved,
    { ...service, serviceName: 'Nama terbaru' },
    standards,
    schedules,
    'super-admin',
  );
  assert.equal(approvedEdit.statuses[service.id], 'approved');
  assert.throws(() =>
    decideManagedService(approvedEdit, service.id, 'rejected'),
  );
  assert.ok(isManagedServiceCatalog(approvedEdit));
});

test('layanan baru Super Admin langsung disetujui, pengajuan Admin IPP menunggu', () => {
  const newService = { ...service, id: 'LYN-NEW', serviceName: 'Baru' };
  const newStandards = standards.map((item) => ({
    ...item,
    id: `NEW-${item.id}`,
    serviceId: newService.id,
  }));
  const newSchedules = schedules.map((item) => ({
    ...item,
    id: `NEW-${item.id}`,
    serviceId: newService.id,
  }));
  const direct = saveManagedService(
    initialManagedServiceCatalog,
    newService,
    newStandards,
    newSchedules,
    'super-admin',
  );
  assert.equal(direct.statuses[newService.id], 'approved');
  const submission = saveManagedService(
    initialManagedServiceCatalog,
    newService,
    newStandards,
    newSchedules,
    'admin-ipp',
  );
  assert.equal(submission.statuses[newService.id], 'pending');
  const removed = removeManagedServices(submission, new Set([newService.id]));
  assert.equal(removed.statuses[newService.id], undefined);
  assert.ok(
    removed.standards.every((item) => item.serviceId !== newService.id),
  );
  assert.ok(
    removed.schedules.every((item) => item.serviceId !== newService.id),
  );
  assert.ok(isManagedServiceCatalog(removed));
});

test('jenis layanan bawaan yang dihapus tidak disisipkan lagi', () => {
  const kept = initialServiceTypes.filter((item) => item.id !== 'JL-001');
  const merged = mergeServiceTypeDefaults(kept, ['JL-001']);
  assert.ok(!merged.some((item) => item.id === 'JL-001'));
  assert.equal(merged.length, initialServiceTypes.length - 1);
});

test('standar lama dari penyimpanan lokal digabung menjadi satu standar per layanan', () => {
  const legacy = structuredClone(initialManagedServiceCatalog);
  legacy.standards = [
    {
      id: 'OLD-1',
      serviceId: service.id,
      procedure: 'Periksa berkas',
      duration: 5,
      order: 1,
      requirements: 'KTP',
    },
    {
      id: 'OLD-2',
      serviceId: service.id,
      procedure: 'Catat hasil',
      duration: 10,
      order: 2,
      requirements: 'Formulir',
    },
    ...legacy.standards
      .filter((item) => item.serviceId !== service.id)
      .map((item) => ({
        ...item,
        procedure: procedureText(item.procedure),
        duration: 10,
        order: 1,
        requirements: 'KTP',
      })),
  ];
  const migrated = migrateLegacyServiceCatalog(legacy);
  assert.ok(migrated);
  const standard = migrated.standards.find(
    (item) => item.serviceId === service.id,
  );
  assert.match(procedureText(standard.procedure), /Periksa berkas/);
  assert.match(procedureText(standard.procedure), /Catat hasil/);
  assert.equal(
    migrated.standards.filter((item) => item.serviceId === service.id).length,
    1,
  );
});

test('form mensyaratkan tepat satu standar layanan yang berisi teks', () => {
  const draft = {
    ...service,
    standards: standards.map(({ serviceId: _serviceId, ...item }) => item),
    schedules: schedules.map(({ serviceId: _serviceId, ...item }) => item),
  };
  assert.equal(validateServiceForm(draft), null);
  assert.match(
    validateServiceForm({ ...draft, standards: [] }),
    /satu standar layanan/,
  );
  assert.match(
    validateServiceForm({
      ...draft,
      standards: [
        {
          ...draft.standards[0],
          procedure: '[{"type":"p","children":[{"text":""}]}]',
        },
      ],
    }),
    /Isi standar prosedur/,
  );
});
