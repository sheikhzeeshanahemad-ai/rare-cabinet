import { ActivityLog, CartItem, HeroSettings, Order, Product, Review } from '../types';
import { defaultHeroSettings, defaultProducts, defaultReviews } from '../data/defaults';

const DB_NAME = 'RareCabinetDB_v4';
const DB_STORE = 'kv';
const STATE_KEY = 'rare_cabinet_state_v4';
const ADMIN_SESSION_KEY = 'rare_cabinet_admin_v4';

export interface PersistedStoreState {
  products: Product[];
  heroSettings: HeroSettings;
  productReviews: Record<number, Review[]>;
  cart: CartItem[];
  wishlist: number[];
  orders: Order[];
  activityLogs: ActivityLog[];
  activeCoupon: string;
}

export function formatINR(val: number): string {
  return '₹' + Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(DB_STORE)) {
        req.result.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadStoreState(): Promise<PersistedStoreState> {
  try {
    const db = await openDB();
    const saved = await new Promise<Partial<PersistedStoreState> | undefined>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as Partial<PersistedStoreState> | undefined);
      req.onerror = () => reject(req.error);
    });

    if (saved) {
      return {
        products: Array.isArray(saved.products) && saved.products.length > 0 ? saved.products : structuredClone(defaultProducts),
        heroSettings: saved.heroSettings ? { ...defaultHeroSettings, ...saved.heroSettings } : structuredClone(defaultHeroSettings),
        productReviews: saved.productReviews ?? structuredClone(defaultReviews),
        cart: Array.isArray(saved.cart) ? saved.cart : [],
        wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
        orders: Array.isArray(saved.orders) ? saved.orders : [],
        activityLogs: Array.isArray(saved.activityLogs) && saved.activityLogs.length > 0
          ? saved.activityLogs
          : [{ message: 'Rare Cabinet vault initialized (12 curated pieces)', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }],
        activeCoupon: typeof saved.activeCoupon === 'string' ? saved.activeCoupon : '',
      };
    }
  } catch {
    // Fallback cleanly to defaults if IndexedDB is restricted
  }

  return {
    products: structuredClone(defaultProducts),
    heroSettings: structuredClone(defaultHeroSettings),
    productReviews: structuredClone(defaultReviews),
    cart: [],
    wishlist: [],
    orders: [],
    activityLogs: [{ message: 'Rare Cabinet vault initialized (12 curated pieces)', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }],
    activeCoupon: '',
  };
}

export async function saveStoreState(state: PersistedStoreState): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}

export function getAdminSession(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminSession(active: boolean): void {
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, active ? 'true' : 'false');
  } catch {
    // Ignore
  }
}

export function compressImageFile(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(e.target?.result ?? '');
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function getCouponsMap(hero: HeroSettings): Record<string, { pct: number; label: string }> {
  const map: Record<string, { pct: number; label: string }> = {
    PRIVILEGE15: { pct: 15, label: 'Cabinet Member Privilege (15% Off)' },
    CABINET10: { pct: 10, label: 'Welcome Privilege (10% Off)' },
  };
  if (hero.couponCode) {
    map[hero.couponCode.toUpperCase()] = {
      pct: Number(hero.discountPct) || 20,
      label: `${hero.title} (${hero.discountPct}% Off)`,
    };
  }
  return map;
}
