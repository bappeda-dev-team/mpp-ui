import assert from 'node:assert/strict';
import test from 'node:test';
import {
  initialServiceCatalog,
  saveCatalogService,
  removeCatalogServices,
} from '../lib/service-catalog.ts';
import { parseProcedure, procedureText } from '../lib/standard-procedure.ts';

test('dummy Dukcapil menghubungkan jenis, standar, dan beberapa jadwal ke layanan', () => {
  const catalog = initialServiceCatalog;
  const ktp = catalog.services.find(
    (item) => item.serviceName === 'Perekaman e-KTP',
  );
  const kk = catalog.services.find(
    (item) => item.serviceName === 'Perubahan Data KK',
  );
  const birth = catalog.services.find(
    (item) => item.serviceName === 'Penerbitan Akta Kelahiran',
  );
  assert.equal(ktp.serviceTypeId, kk.serviceTypeId);
  assert.notEqual(ktp.serviceTypeId, birth.serviceTypeId);
  for (const service of [ktp, kk, birth]) {
    assert.equal(
      catalog.standards.filter((item) => item.serviceId === service.id).length,
      1,
    );
    assert.match(
      procedureText(
        catalog.standards.find((item) => item.serviceId === service.id)
          .procedure,
      ),
      /Persyaratan:/,
    );
    assert.ok(
      catalog.schedules.some(
        (item) =>
          item.serviceId === service.id && item.hours === '09.00 - 12.00',
      ),
    );
  }
  assert.equal(
    catalog.schedules.filter((item) => item.serviceId === ktp.id).length,
    2,
  );
  const ktpStandard = catalog.standards.find(
    (item) => item.serviceId === ktp.id,
  );
  const ktpNodes = parseProcedure(ktpStandard.procedure);
  assert.equal(ktpNodes[0].children[0].bold, true);
  assert.equal(ktpNodes[1].children[0].text, 'Persyaratan:');
  assert.equal(ktpNodes[2].type, 'ul');
  assert.equal(ktpNodes[2].children.length, 2);
  const ids = new Set(catalog.services.map((item) => item.id));
  for (const item of [...catalog.standards, ...catalog.schedules])
    assert.ok(ids.has(item.serviceId));
  assert.ok(
    catalog.services.every(
      (item) => !('scheduleId' in item) && !('requirements' in item),
    ),
  );
});

test('format poin lama dibaca sebagai judul tebal dan persyaratan terpisah', () => {
  const oldProcedure = JSON.stringify([
    {
      type: 'ul',
      children: [
        {
          type: 'li',
          children: [
            {
              type: 'lic',
              children: [
                {
                  text: 'Pemeriksaan berkas (5 menit) — Persyaratan: KTP, Kartu Keluarga',
                },
              ],
            },
          ],
        },
      ],
    },
  ]);
  const nodes = parseProcedure(oldProcedure);
  assert.equal(nodes[0].children[0].bold, true);
  assert.equal(nodes[2].type, 'ul');
  assert.equal(nodes[2].children.length, 2);
});

test('menyimpan layanan mengganti hanya standar dan jadwal layanan terkait', () => {
  const original = structuredClone(initialServiceCatalog);
  const service = {
    ...original.services[0],
    serviceName: 'Perubahan Data KK terbaru',
  };
  const standard = {
    ...original.standards[0],
    id: 'STD-NEW',
    procedure: 'Verifikasi ulang',
  };
  const schedule = {
    ...original.schedules[0],
    id: 'JDL-NEW',
    hours: '10.00 - 13.00',
  };
  const updated = saveCatalogService(original, service, [standard], [schedule]);
  assert.equal(updated.services.length, original.services.length);
  assert.deepEqual(
    updated.standards.filter((item) => item.serviceId === service.id),
    [standard],
  );
  assert.deepEqual(
    updated.schedules.filter((item) => item.serviceId === service.id),
    [schedule],
  );
  assert.deepEqual(
    updated.standards.filter((item) => item.serviceId !== service.id),
    original.standards.filter((item) => item.serviceId !== service.id),
  );
  assert.deepEqual(
    updated.schedules.filter((item) => item.serviceId !== service.id),
    original.schedules.filter((item) => item.serviceId !== service.id),
  );
  assert.deepEqual(original, initialServiceCatalog);
  assert.throws(() =>
    saveCatalogService(
      original,
      service,
      [{ ...standard, serviceId: 'INVALID' }],
      [schedule],
    ),
  );
  assert.throws(() =>
    saveCatalogService(original, service, [standard, standard], [schedule]),
  );
  const added = saveCatalogService(
    original,
    { ...service, id: 'LYN-NEW' },
    [{ ...standard, serviceId: 'LYN-NEW' }],
    [{ ...schedule, serviceId: 'LYN-NEW' }],
  );
  assert.equal(added.services.length, original.services.length + 1);
});

test('hapus layanan membersihkan standar dan jadwal terkait tanpa data yatim', () => {
  const ids = new Set(['LYN-001', 'LYN-004']);
  const updated = removeCatalogServices(initialServiceCatalog, ids);
  assert.ok(updated.services.every((item) => !ids.has(item.id)));
  assert.ok(updated.standards.every((item) => !ids.has(item.serviceId)));
  assert.ok(updated.schedules.every((item) => !ids.has(item.serviceId)));
  assert.deepEqual(
    updated.standards,
    initialServiceCatalog.standards.filter((item) => !ids.has(item.serviceId)),
  );
});
