process.env.NODE_ENV = 'test-backend';
const { describe, it, before, after, afterEach } = require('node:test');
const { expect } = require('expect');
const request = require('supertest')(require('../server'));
const db = require('../db-config');
const { resetDatabase } = require('./testBase');
const { students, teachers } = require('../fixtures/demo-records.cjs');

before(() => resetDatabase(db));
afterEach(() => resetDatabase(db));
after(() => db.destroy());

// Test the public contracts independently using explicitly synthetic fixtures.
for (const { entity, initial, added, updated } of [
  { entity: 'Teacher', initial: teachers,
    added: { id: 10033, name: 'Demo Teacher New', age: 42 },
    updated: { id: 10002, name: 'Demo Teacher Updated', age: 50 } },
  { entity: 'Student', initial: students,
    added: { id: 99999, name: 'Demo Student New', age: 12, hometown: 'Galle' },
    updated: { id: 20002, name: 'Demo Student Updated', age: 15, hometown: 'Homagama' } },
]) {
  const list = () => request.get('/list' + entity + 's').expect(200);
  const lookup = id => request.post('/get' + entity + 'Info').send({ id }).expect(200);
  describe(entity + ' record contracts', () => {
    it('lists the complete ordered fixture records', async () => {
      expect((await list()).body).toEqual(initial);
    });
    it('creates a record visible through both list and lookup', async () => {
      await request.post('/add' + entity).send(added).expect(200);
      expect((await lookup(added.id)).body).toEqual([added]);
      expect((await list()).body).toEqual([...initial, added]);
    });
    it('updates only the addressed record', async () => {
      await request.post('/edit' + entity).send(updated).expect(200);
      expect((await lookup(updated.id)).body).toEqual([updated]);
      expect((await list()).body).toEqual(initial.map(row => row.id === updated.id ? updated : row));
    });
    it('removes the addressed record without changing the others', async () => {
      const id = initial[2].id;
      await request.post('/delete' + entity).send({ id }).expect(200);
      expect((await list()).body).toEqual(initial.slice(0, 2));
      await request.post('/get' + entity + 'Info').send({ id }).expect(404);
    });
    it('returns exactly one requested record by ID', async () => {
      const record = initial[1];
      expect((await lookup(record.id)).body).toEqual([record]);
    });
  });
}

it('keeps the browser fixture reset out of the regular API', async () => {
  await request.get('/dbinitialize').expect(404);
});
