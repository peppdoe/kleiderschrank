import { describe, expect, it } from 'vitest';
import { createItem } from '../db/items';
import { getMeta, META_USER_NAME, setMeta } from '../db/meta';
import { createOutfit } from '../db/outfits';
import { db, type Item } from '../db/schema';
import { fakePhoto } from '../test/factories';
import { BackupError, backupFileName, exportBackup, importBackup, parseBackup } from './backup';

const fakeThumb = async (full: Blob) => new Blob([`thumb-of-${await full.text()}`], { type: 'image/jpeg' });
const byId = (a: Item, b: Item) => a.id.localeCompare(b.id);

async function seedWardrobe() {
  const a = await createItem({ category: 'top', colors: ['blue'], seasons: ['winter'], note: 'Wolle' }, fakePhoto('a'));
  const b = await createItem({ category: 'pants', colors: ['black'], seasons: [], note: '' }, fakePhoto('b'));
  const outfit = await createOutfit('Büro', [a, b]);
  return { a, b, outfit };
}

async function clearAll() {
  await Promise.all(db.tables.map((t) => t.clear()));
}

async function expectRejectedWithoutChanges(text: string) {
  const items = await db.items.count();
  const outfits = await db.outfits.count();
  await expect(importBackup(text, fakeThumb)).rejects.toBeInstanceOf(BackupError);
  expect(await db.items.count()).toBe(items);
  expect(await db.outfits.count()).toBe(outfits);
}

describe('export + import', () => {
  it('restores the greeting name on a fresh device with backup v1', async () => {
    await setMeta(META_USER_NAME, 'Demo');
    const text = await exportBackup();
    await clearAll();
    await importBackup(text, fakeThumb);
    expect(await getMeta(META_USER_NAME)).toBe('Demo');
  });

  it('keeps the local greeting for older backups without a name', async () => {
    const text = await exportBackup();
    await setMeta(META_USER_NAME, 'Local');
    await importBackup(text, fakeThumb);
    expect(await getMeta(META_USER_NAME)).toBe('Local');
  });

  it('rejects invalid names before replacing the wardrobe', async () => {
    const backup = JSON.parse(await exportBackup());
    await seedWardrobe();
    await expectRejectedWithoutChanges(JSON.stringify({ ...backup, userName: 42 }));
  });

  it('restores items, outfits and photos exactly', async () => {
    const { a, b } = await seedWardrobe();
    const itemsBefore = (await db.items.toArray()).sort(byId);
    const outfitsBefore = await db.outfits.toArray();
    const json = await exportBackup(new Date('2026-10-10T12:00:00.000Z'));
    await clearAll();

    expect(await importBackup(json, fakeThumb)).toEqual({ items: 2, outfits: 1 });
    expect((await db.items.toArray()).sort(byId)).toEqual(itemsBefore);
    expect(await db.outfits.toArray()).toEqual(outfitsBefore);
    expect(await (await db.photos.get(a))!.full.text()).toBe('a-full');
    expect(await (await db.photos.get(b))!.thumb.text()).toBe('thumb-of-b-full');
  });

  it('reports when a backup was made, for the import confirmation', async () => {
    await seedWardrobe();
    const parsed = parseBackup(await exportBackup(new Date('2026-10-03T08:00:00.000Z')));
    expect(parsed.exportedAt).toBe('2026-10-03T08:00:00.000Z');
    expect(parsed.items).toHaveLength(2);
    expect(parsed.outfits).toHaveLength(1);
  });

  it('writes the agreed header', async () => {
    const parsed = JSON.parse(await exportBackup(new Date('2026-10-10T12:00:00.000Z')));
    expect(parsed).toMatchObject({ app: 'kleiderschrank', version: 1, exportedAt: '2026-10-10T12:00:00.000Z' });
  });

  it('round-trips an empty wardrobe', async () => {
    const json = await exportBackup();
    expect(await importBackup(json, fakeThumb)).toEqual({ items: 0, outfits: 0 });
  });

  it('replaces existing data instead of merging', async () => {
    await seedWardrobe();
    const json = await exportBackup();
    await createItem({ category: 'shoes', colors: [], seasons: [], note: '' }, fakePhoto('extra'));
    await importBackup(json, fakeThumb);
    expect(await db.items.count()).toBe(2);
  });

  it('removes outfit references to missing items and drops orphan photos', async () => {
    const { a } = await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    raw.outfits[0].itemIds = [a, 'missing', a];
    raw.photos.push({ itemId: 'nobody', full: raw.photos[0].full });
    await clearAll();
    await importBackup(JSON.stringify(raw), fakeThumb);
    expect((await db.outfits.toArray())[0].itemIds).toEqual([a]);
    expect(await db.photos.get('nobody')).toBeUndefined();
  });
});

describe('invalid backups', () => {
  it('rejects text that is not JSON', async () => {
    await seedWardrobe();
    await expectRejectedWithoutChanges('das ist kein backup');
  });

  it('rejects files of another app or version', async () => {
    await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, app: 'andere-app' }));
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, version: 2 }));
  });

  it('rejects unknown categories, missing photos and broken base64', async () => {
    await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, items: [{ ...raw.items[0], category: 'hut' }, raw.items[1]] }));
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, photos: raw.photos.slice(1) }));
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, photos: raw.photos.map((p: object) => ({ ...p, full: '###' })) }));
  });

  it('rejects duplicate item ids', async () => {
    await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, items: [raw.items[0], raw.items[0]] }));
  });

  it('keeps data when thumbnails cannot be created', async () => {
    await seedWardrobe();
    const json = await exportBackup();
    const failingThumb = async () => { throw new Error('canvas kaputt'); };
    await expect(importBackup(json, failingThumb)).rejects.toBeInstanceOf(BackupError);
    expect(await db.items.count()).toBe(2);
  });
});

describe('backupFileName', () => {
  it('uses the local date', () => {
    expect(backupFileName(new Date(2026, 9, 5, 23, 30))).toBe('kleiderschrank-backup-2026-10-05.json');
  });
});

describe('favorites in the backup', () => {
  it('keeps favorites through export and import, still as version 1', async () => {
    const a = await createItem({ category: 'top', colors: [], seasons: [], note: '' }, fakePhoto('a'));
    await db.items.update(a, { favorite: true });
    const json = await exportBackup();
    expect(JSON.parse(json).version).toBe(1);
    await importBackup(json, async () => new Blob(['t'], { type: 'image/jpeg' }));
    expect((await db.items.get(a))!.favorite).toBe(true);
  });
});

describe('wear photos in the backup', () => {
  const anchorThumb = async (full: Blob, options?: { anchor?: string }) =>
    new Blob([`thumb-${options?.anchor ?? 'center'}-of-${await full.text()}`], { type: 'image/jpeg' });

  it('exports outfitPhotos and restores them with a top-anchored thumbnail, still as version 1', async () => {
    const { a } = await seedWardrobe();
    const look = await createOutfit('Spiegel', [a], fakePhoto('look'));
    const json = await exportBackup();
    const raw = JSON.parse(json);
    expect(raw.version).toBe(1);
    expect(raw.outfitPhotos).toHaveLength(1);
    expect(raw.outfitPhotos[0].outfitId).toBe(look);
    await clearAll();

    await importBackup(json, anchorThumb);
    const photo = await db.outfitPhotos.get(look);
    expect(await photo!.full.text()).toBe('look-full');
    expect(await photo!.thumb.text()).toBe('thumb-top-of-look-full');
    expect(await (await db.photos.get(a))!.thumb.text()).toBe('thumb-center-of-a-full');
  });

  it('accepts an older backup without outfitPhotos and clears local wear photos', async () => {
    const { a } = await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    delete raw.outfitPhotos;
    await createOutfit('Lokal', [a], fakePhoto('lokal'));
    expect(await db.outfitPhotos.count()).toBe(1);

    expect(await importBackup(JSON.stringify(raw), fakeThumb)).toEqual({ items: 2, outfits: 1 });
    expect(await db.outfitPhotos.count()).toBe(0);
    expect(parseBackup(JSON.stringify(raw)).outfitPhotos).toEqual([]);
  });

  it('drops wear photos of outfits that are not in the backup', async () => {
    await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    raw.outfitPhotos = [{ outfitId: 'gibt-es-nicht', full: raw.photos[0].full }];
    await clearAll();
    await importBackup(JSON.stringify(raw), fakeThumb);
    expect(await db.outfitPhotos.count()).toBe(0);
  });

  it('rejects broken outfitPhotos without touching the data', async () => {
    const { outfit } = await seedWardrobe();
    const raw = JSON.parse(await exportBackup());
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, outfitPhotos: 'kaputt' }));
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, outfitPhotos: [{ outfitId: outfit }] }));
    await expectRejectedWithoutChanges(JSON.stringify({ ...raw, outfitPhotos: [{ outfitId: outfit, full: '###' }] }));
  });
});

describe('item names in the backup', () => {
  it('keeps names through export and import, still as version 1', async () => {
    const a = await createItem({ category: 'top', colors: [], seasons: [], note: '', name: 'Lieblingsbluse' }, fakePhoto('a'));
    const json = await exportBackup();
    expect(JSON.parse(json).version).toBe(1);
    await clearAll();
    await importBackup(json, fakeThumb);
    expect((await db.items.get(a))!.name).toBe('Lieblingsbluse');
  });
});
