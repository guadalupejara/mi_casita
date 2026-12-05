import {
  addDoc,
  collection,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import { db } from '../lib/firebase';
import { Display, DisplayFormValues, GridSettings } from '../Types/types';

/* ---------- errors ---------- */

export type DisplayErrorCode = 'permission-denied' | 'offline' | 'unknown';

export class DisplayServiceError extends Error {
  code: DisplayErrorCode;
  constructor(code: DisplayErrorCode, message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = 'DisplayServiceError';
    Object.setPrototypeOf(this, DisplayServiceError.prototype); // keeps instanceof working on older targets
    this.code = code;
    this.cause = options?.cause;
  }
}

// Turns a raw Firestore error into one the page can act on. The service never
// swallows errors: it adds context and rethrows, and the page decides what to show.
const toDisplayError = (error: unknown, action: string): DisplayServiceError => {
  if (error instanceof DisplayServiceError) return error;
  const code = error instanceof FirebaseError ? error.code : '';
  if (code === 'permission-denied') {
    return new DisplayServiceError('permission-denied', `You don't have access to this window (${action}).`, { cause: error });
  }
  if (code === 'unavailable') {
    return new DisplayServiceError('offline', `You appear to be offline (${action}).`, { cause: error });
  }
  return new DisplayServiceError('unknown', `Something went wrong (${action}).`, { cause: error });
};

/* ---------- defaults ---------- */

// Keeps cells roughly square: swap columns and rows with the orientation.
export const gridForOrientation = (orientation: Display['orientation']): GridSettings =>
  orientation === 'landscape'
    ? { columns: 12, rows: 8, gap: 8, snap: true, showLines: true }
    : { columns: 8, rows: 12, gap: 8, snap: true, showLines: true };

export const defaultDisplayValues: DisplayFormValues = {
  name: "My window",
  mode: "standard",
  background: { type: "color", value: "#b3877a" },
  orientation: "portrait",
  isActive: false,
  sleepTimer: 0,
  pinLockEnabled: false,
  pinCode: "",
  widgets: [],
  autoRefreshInterval: null,
  grid: gridForOrientation("portrait"),
  locked: false,
  fullscreen: true,
  hideCursor: true,
  keepAwake: true,
};

/* ---------- mapping ---------- */

// The fields the settings form edits (no id / uid / timestamps).
export const toFormValues = (display: Display): DisplayFormValues => {
  const { id, uid, createdAt, updatedAt, ...values } = display;
  return values;
};

// Merge with defaults so settings added later don't break older documents.
const fromData = (id: string, data: DocumentData): Display => {
  const orientation = data.orientation ?? defaultDisplayValues.orientation;
  return {
    ...defaultDisplayValues,
    ...data,
    background: { ...defaultDisplayValues.background, ...data.background },
    grid: { ...gridForOrientation(orientation), ...data.grid },
    id,
    uid: data.uid,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  } as Display;
};

const millis = (t: any): number =>
  typeof t?.toMillis === 'function' ? t.toMillis() : typeof t === 'number' ? t : 0;

// Builds a new display locally. doc(collection) generates an id without any
// network call, and nothing is written until the first save.
export const createDisplay = (uid: string): Display => ({
  ...defaultDisplayValues,
  id: doc(collection(db, 'displays')).id,
  uid,
  createdAt: null,
  updatedAt: null,
});

/* ---------- load / save ---------- */

// Small in-memory cache so navigating away and back doesn't re-read Firestore.
const cache = new Map<string, Display>();
const defaultIdByUser = new Map<string, string>();

/**
 * Loads one display (a "window").
 * - With a displayId: that display (or a fresh unsaved one with that id).
 * - Without: the user's oldest display, or a fresh unsaved one.
 */
export const loadDisplay = async (uid: string, displayId?: string): Promise<Display> => {
  try {
    return await loadDisplayUnsafe(uid, displayId);
  } catch (error) {
    throw toDisplayError(error, 'loading window');
  }
};

const loadDisplayUnsafe = async (uid: string, displayId?: string): Promise<Display> => {
  if (displayId) {
    const cached = cache.get(displayId);
    if (cached && cached.uid === uid) return cached;

    const snap = await getDoc(doc(db, 'displays', displayId));
    const display = snap.exists()
      ? fromData(snap.id, snap.data())
      : { ...createDisplay(uid), id: displayId };
    cache.set(display.id, display);
    return display;
  }

  const cachedId = defaultIdByUser.get(uid);
  const cachedDefault = cachedId ? cache.get(cachedId) : undefined;
  if (cachedDefault && cachedDefault.uid === uid) return cachedDefault;

  const snap = await getDocs(query(collection(db, 'displays'), where('uid', '==', uid)));
  const displays = snap.docs
    .map((d) => fromData(d.id, d.data()))
    .sort((a, b) => millis(a.createdAt) - millis(b.createdAt));
  const display = displays[0] ?? createDisplay(uid);
  cache.set(display.id, display);
  defaultIdByUser.set(uid, display.id);
  return display;
};

// Creates the document on first save, updates it afterwards. merge keeps any
// fields this code doesn't know about yet (e.g. widgets later).
export const saveDisplay = async (display: Display): Promise<Display> => {
  const { id, createdAt, updatedAt, ...data } = display;
  try {
    await setDoc(
      doc(db, 'displays', id),
      {
        ...data,
        ...(createdAt ? {} : { createdAt: serverTimestamp() }), // only on first save
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    throw toDisplayError(error, 'saving window');
  }
  const saved = { ...display, createdAt: createdAt ?? Date.now(), updatedAt: Date.now() };
  cache.set(id, saved); // only cache after the write succeeds
  return saved;
};

/* ---------- original ---------- */

// Your original helper. The window page now saves through saveDisplay (it updates
// one document by id instead of adding a new one every time), so this is unused.
export const addDisplayToDB = async (display: Display, uid: string) => {
  const docRef = await addDoc(collection(db, "displays"), {
    ...display,
    uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};