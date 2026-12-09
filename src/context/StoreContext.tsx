import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { DEFAULT_CONTACT_SETTINGS, DEFAULT_MENU_ITEMS } from '../data/defaults';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { ContactSettings, MenuItem, OrderCartItem } from '../types';

interface StoreContextValue {
  menuItems: MenuItem[];
  contactSettings: ContactSettings;
  loadingMenu: boolean;
  usingDefaultMenu: boolean;
  cart: OrderCartItem[];
  drawerOpen: boolean;
  openOrderDrawer: (preselectedItem?: MenuItem, quantity?: number) => void;
  closeOrderDrawer: () => void;
  addToOrder: (item: MenuItem, quantity?: number) => void;
  updateOrderQty: (itemId: string, quantity: number) => void;
  removeFromOrder: (itemId: string) => void;
  clearOrder: () => void;
  totalCartPieces: number;
  totalCartBhd: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [firestoreItems, setFirestoreItems] = useState<MenuItem[]>([]);
  const [hasLoadedMenu, setHasLoadedMenu] = useState(false);
  const [contactSettings, setContactSettings] = useState<ContactSettings>(DEFAULT_CONTACT_SETTINGS);
  const [cart, setCart] = useState<OrderCartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const menuQuery = query(
      collection(db, 'menuItems'),
      orderBy('sortOrder', 'asc'),
      limit(50)
    );

    const unsubscribeMenu = onSnapshot(
      menuQuery,
      (snapshot) => {
        const loaded: MenuItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: String(data.name || ''),
            description: String(data.description || ''),
            priceBhd: Number(data.priceBhd ?? 0.3),
            unit: String(data.unit || '1 piece'),
            imageUrl: String(data.imageUrl || ''),
            category: String(data.category || 'Savory Snacks'),
            available: Boolean(data.available ?? true),
            sortOrder: Number(data.sortOrder ?? 1),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setFirestoreItems(loaded);
        setHasLoadedMenu(true);
      },
      (error) => {
        setHasLoadedMenu(true);
        handleFirestoreError(error, OperationType.LIST, 'menuItems');
      }
    );

    const contactRef = doc(db, 'settings', 'contact');
    const unsubscribeContact = onSnapshot(
      contactRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setContactSettings({
            businessName: String(data.businessName || DEFAULT_CONTACT_SETTINGS.businessName),
            tagline: String(data.tagline || DEFAULT_CONTACT_SETTINGS.tagline),
            phoneNumber: String(data.phoneNumber || DEFAULT_CONTACT_SETTINGS.phoneNumber),
            whatsappNumber: String(data.whatsappNumber || DEFAULT_CONTACT_SETTINGS.whatsappNumber),
            email: String(data.email || DEFAULT_CONTACT_SETTINGS.email),
            address: String(data.address || DEFAULT_CONTACT_SETTINGS.address),
            openingHours: String(data.openingHours || DEFAULT_CONTACT_SETTINGS.openingHours),
            menuSeeded: Boolean(data.menuSeeded ?? false),
            updatedAt: data.updatedAt,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/contact');
      }
    );

    return () => {
      unsubscribeMenu();
      unsubscribeContact();
    };
  }, []);

  const usingDefaultMenu =
    hasLoadedMenu && firestoreItems.length === 0 && !contactSettings.menuSeeded;
  const menuItems =
    firestoreItems.length > 0
      ? firestoreItems
      : contactSettings.menuSeeded
        ? []
        : DEFAULT_MENU_ITEMS;

  const addToOrder = useCallback((item: MenuItem, quantity = 1) => {
    const safeQty = Math.max(1, Math.min(200, Math.floor(quantity)));
    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, item, quantity: Math.min(200, entry.quantity + safeQty) }
            : entry
        );
      }
      return [...prev, { item, quantity: safeQty }];
    });
  }, []);

  const openOrderDrawer = useCallback(
    (preselectedItem?: MenuItem, quantity = 1) => {
      if (preselectedItem) {
        addToOrder(preselectedItem, quantity);
      }
      setDrawerOpen(true);
    },
    [addToOrder]
  );

  const closeOrderDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const updateOrderQty = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((entry) => entry.item.id !== itemId));
      return;
    }
    const safeQty = Math.min(200, Math.floor(quantity));
    setCart((prev) =>
      prev.map((entry) =>
        entry.item.id === itemId ? { ...entry, quantity: safeQty } : entry
      )
    );
  }, []);

  const removeFromOrder = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== itemId));
  }, []);

  const clearOrder = useCallback(() => {
    setCart([]);
  }, []);

  const totalCartPieces = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalCartBhd = cart.reduce(
    (sum, entry) => sum + entry.item.priceBhd * entry.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        menuItems,
        contactSettings,
        loadingMenu: !hasLoadedMenu,
        usingDefaultMenu,
        cart,
        drawerOpen,
        openOrderDrawer,
        closeOrderDrawer,
        addToOrder,
        updateOrderQty,
        removeFromOrder,
        clearOrder,
        totalCartPieces,
        totalCartBhd,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
