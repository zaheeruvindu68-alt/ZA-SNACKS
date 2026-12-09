import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import {
  Check,
  Edit3,
  Image as ImageIcon,
  Inbox,
  Lock,
  Mail,
  Phone,
  Plus,
  Save,
  Trash2,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { DEFAULT_MENU_ITEMS, PRESET_FOOD_IMAGES } from '../data/defaults';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  formatBhd,
  formatFilsLabel,
  sanitizeSlugId,
  VALIDATION_LIMITS,
} from '../lib/validation';
import { ContactMessage, ContactSettings, MenuItem } from '../types';
import { FoodImage } from '../components/FoodImage';

type AdminTab = 'menu' | 'contact' | 'messages';

interface MenuFormState {
  id: string | null;
  name: string;
  description: string;
  priceBhd: string;
  unit: string;
  category: string;
  imageUrl: string;
  available: boolean;
  sortOrder: string;
}

const EMPTY_MENU_FORM: MenuFormState = {
  id: null,
  name: '',
  description: '',
  priceBhd: '0.300',
  unit: '1 piece',
  category: 'Savory Snacks',
  imageUrl: PRESET_FOOD_IMAGES[0].url,
  available: true,
  sortOrder: '4',
};

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, adminChecking } = useAuth();
  const { menuItems, contactSettings, usingDefaultMenu } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Menu form modal/panel state
  const [editingForm, setEditingForm] = useState<MenuFormState | null>(null);
  const [savingItem, setSavingItem] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Contact settings form state
  const [settingsForm, setSettingsForm] = useState<ContactSettings>(contactSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Customer messages state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const seededOnceRef = useRef(false);

  // Keep contact settings form synchronized when Firestore updates
  useEffect(() => {
    setSettingsForm(contactSettings);
  }, [contactSettings]);

  // One-time database bootstrap for verified admin when Firestore menu is unseeded
  useEffect(() => {
    if (!authReady || adminChecking || !isAdmin) return;
    if (!usingDefaultMenu || seededOnceRef.current) return;

    seededOnceRef.current = true;
    const seedDatabase = async () => {
      try {
        const batch = writeBatch(db);
        for (const item of DEFAULT_MENU_ITEMS) {
          batch.set(doc(db, 'menuItems', item.id), {
            name: item.name,
            description: item.description,
            priceBhd: item.priceBhd,
            unit: item.unit,
            imageUrl: item.imageUrl,
            category: item.category,
            available: item.available,
            sortOrder: item.sortOrder,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        batch.set(doc(db, 'settings', 'contact'), {
          businessName: contactSettings.businessName,
          tagline: contactSettings.tagline,
          phoneNumber: contactSettings.phoneNumber,
          whatsappNumber: contactSettings.whatsappNumber,
          email: contactSettings.email,
          address: contactSettings.address,
          openingHours: contactSettings.openingHours,
          menuSeeded: true,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'menuItems');
      }
    };
    void seedDatabase();
  }, [authReady, adminChecking, isAdmin, usingDefaultMenu, contactSettings]);

  // Subscribe to customer contact inquiries (admin only)
  useEffect(() => {
    if (!authReady || adminChecking || !isAdmin) return;
    setLoadingMessages(true);
    const messagesQuery = query(
      collection(db, 'contactMessages'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      messagesQuery,
      (snap) => {
        const loaded: ContactMessage[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            email: String(data.email || ''),
            phone: String(data.phone || ''),
            message: String(data.message || ''),
            status: data.status === 'read' ? 'read' : 'new',
            createdAt: data.createdAt,
          };
        });
        setMessages(loaded);
        setLoadingMessages(false);
      },
      (error) => {
        setLoadingMessages(false);
        handleFirestoreError(error, OperationType.LIST, 'contactMessages');
      }
    );
    return unsubscribe;
  }, [authReady, adminChecking, isAdmin]);

  if (!authReady || adminChecking) {
    return (
      <div className="min-h-[75vh] bg-neutral-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#FF6B00] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-neutral-600">Verifying administrator access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" state={{ from: '/admin' }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-neutral-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0B0B0D]">
            Access Restricted
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            This private dashboard is restricted to authorized ZA SNACKS administrators. Customer accounts have view-only access to the menu and ordering pages.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/menu"
              className="px-5 py-2.5 rounded-xl bg-[#0B0B0D] text-white text-sm font-semibold hover:bg-neutral-800 transition-colors"
            >
              Return to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingForm) return;

    if (!file.type.startsWith('image/')) {
      setStatusBanner({ type: 'err', text: 'Please select a valid image file (JPG, PNG, or WebP).' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatusBanner({ type: 'err', text: 'Image must be smaller than 5 MB.' });
      return;
    }

    const safeFileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storageRef = ref(storage, `menu-images/${safeFileName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setUploadProgress(0);
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(pct);
      },
      (err) => {
        setUploadProgress(null);
        setStatusBanner({
          type: 'err',
          text: `Image upload failed (${err.code || 'storage error'}). You can also paste an image URL or choose a preset image below.`,
        });
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          setEditingForm((prev) => (prev ? { ...prev, imageUrl: downloadUrl } : prev));
          setUploadProgress(null);
          setStatusBanner({ type: 'ok', text: 'Food image uploaded successfully.' });
        } catch {
          setUploadProgress(null);
          setStatusBanner({ type: 'err', text: 'Upload completed, but failed to retrieve image URL.' });
        }
      }
    );
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    setStatusBanner(null);

    const cleanName = editingForm.name.trim();
    const cleanDesc = editingForm.description.trim();
    const parsedPrice = Number(editingForm.priceBhd);
    const cleanUnit = editingForm.unit.trim();
    const cleanCat = editingForm.category.trim();
    const cleanImg = editingForm.imageUrl.trim();
    const parsedOrder = Number(editingForm.sortOrder);

    if (
      cleanName.length < VALIDATION_LIMITS.menuItem.nameMin ||
      cleanName.length > VALIDATION_LIMITS.menuItem.nameMax
    ) {
      setStatusBanner({ type: 'err', text: 'Food name must be between 2 and 80 characters.' });
      return;
    }
    if (cleanDesc.length > VALIDATION_LIMITS.menuItem.descriptionMax) {
      setStatusBanner({ type: 'err', text: 'Description cannot exceed 300 characters.' });
      return;
    }
    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < VALIDATION_LIMITS.menuItem.priceMin ||
      parsedPrice > VALIDATION_LIMITS.menuItem.priceMax
    ) {
      setStatusBanner({ type: 'err', text: 'Enter a valid BHD price (e.g., 0.300).' });
      return;
    }
    if (
      cleanUnit.length < VALIDATION_LIMITS.menuItem.unitMin ||
      cleanUnit.length > VALIDATION_LIMITS.menuItem.unitMax
    ) {
      setStatusBanner({ type: 'err', text: 'Unit is required (e.g., 1 piece).' });
      return;
    }
    if (
      cleanImg.length < VALIDATION_LIMITS.menuItem.imageUrlMin ||
      cleanImg.length > VALIDATION_LIMITS.menuItem.imageUrlMax
    ) {
      setStatusBanner({ type: 'err', text: 'Please provide a food image URL or upload an image.' });
      return;
    }

    setSavingItem(true);
    try {
      const safeOrder = Number.isFinite(parsedOrder)
        ? Math.max(0, Math.min(10000, Math.round(parsedOrder)))
        : 1;

      if (editingForm.id) {
        const docRef = doc(db, 'menuItems', editingForm.id);
        await updateDoc(docRef, {
          name: cleanName,
          description: cleanDesc,
          priceBhd: Number(parsedPrice.toFixed(3)),
          unit: cleanUnit,
          imageUrl: cleanImg,
          category: cleanCat || 'Savory Snacks',
          available: editingForm.available,
          sortOrder: safeOrder,
          updatedAt: serverTimestamp(),
        });
        setStatusBanner({ type: 'ok', text: `Updated "${cleanName}" on the live menu.` });
      } else {
        const slugId = sanitizeSlugId(cleanName);
        const docRef = doc(db, 'menuItems', slugId);
        await setDoc(docRef, {
          name: cleanName,
          description: cleanDesc,
          priceBhd: Number(parsedPrice.toFixed(3)),
          unit: cleanUnit,
          imageUrl: cleanImg,
          category: cleanCat || 'Savory Snacks',
          available: editingForm.available,
          sortOrder: safeOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        // Ensure menuSeeded flag is true so public reflects Firestore accurately
        await setDoc(
          doc(db, 'settings', 'contact'),
          {
            ...contactSettings,
            menuSeeded: true,
            updatedAt: serverTimestamp(),
          }
        );
        setStatusBanner({ type: 'ok', text: `Added "${cleanName}" to the live menu.` });
      }
      setEditingForm(null);
    } catch (err) {
      setStatusBanner({ type: 'err', text: 'Could not save menu item. Please check fields and permissions.' });
      handleFirestoreError(err, OperationType.WRITE, 'menuItems');
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteMenuItem = async (itemId: string, itemName: string) => {
    setStatusBanner(null);
    try {
      await deleteDoc(doc(db, 'menuItems', itemId));
      setConfirmDeleteId(null);
      setStatusBanner({ type: 'ok', text: `Removed "${itemName}" from the menu.` });
    } catch (err) {
      setStatusBanner({ type: 'err', text: 'Could not delete item.' });
      handleFirestoreError(err, OperationType.DELETE, `menuItems/${itemId}`);
    }
  };

  const handleSaveContactSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);

    const cleanBusinessName = settingsForm.businessName.trim();
    const cleanTagline = settingsForm.tagline.trim();
    const cleanPhone = settingsForm.phoneNumber.trim();
    const cleanWhatsapp = settingsForm.whatsappNumber.trim();
    const cleanEmail = settingsForm.email.trim();
    const cleanAddress = settingsForm.address.trim();
    const cleanHours = settingsForm.openingHours.trim();

    if (cleanBusinessName.length < 2 || cleanBusinessName.length > 80) {
      setStatusBanner({ type: 'err', text: 'Business name must be 2–80 characters.' });
      return;
    }
    if (!VALIDATION_LIMITS.contactSettings.phonePattern.test(cleanPhone) || cleanPhone.length < 6) {
      setStatusBanner({ type: 'err', text: 'Please enter a valid contact phone number.' });
      return;
    }
    if (!VALIDATION_LIMITS.contactSettings.phonePattern.test(cleanWhatsapp) || cleanWhatsapp.length < 6) {
      setStatusBanner({ type: 'err', text: 'Please enter a valid WhatsApp number.' });
      return;
    }
    if (!VALIDATION_LIMITS.contactSettings.emailPattern.test(cleanEmail)) {
      setStatusBanner({ type: 'err', text: 'Please enter a valid business email address.' });
      return;
    }

    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'contact'), {
        businessName: cleanBusinessName,
        tagline: cleanTagline,
        phoneNumber: cleanPhone,
        whatsappNumber: cleanWhatsapp,
        email: cleanEmail,
        address: cleanAddress,
        openingHours: cleanHours,
        menuSeeded: true,
        updatedAt: serverTimestamp(),
      });
      setStatusBanner({
        type: 'ok',
        text: 'Contact numbers and business information updated across the live website.',
      });
    } catch (err) {
      setStatusBanner({ type: 'err', text: 'Failed to update contact settings.' });
      handleFirestoreError(err, OperationType.WRITE, 'settings/contact');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleMessageStatus = async (msg: ContactMessage) => {
    const nextStatus = msg.status === 'new' ? 'read' : 'new';
    try {
      await updateDoc(doc(db, 'contactMessages', msg.id), { status: nextStatus });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${msg.id}`);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`);
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'new').length;

  return (
    <div className="bg-neutral-50 min-h-[82vh]">
      {/* Top Admin Header */}
      <section className="bg-[#0B0B0D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#FF6B00] tracking-wide mb-1">
              Private Admin Workspace
            </p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight">
              ZA SNACKS Dashboard
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Signed in as {user.email}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-1 p-1 bg-white/10 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'menu'
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Menu Items ({menuItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'contact'
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Contact &amp; WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'messages'
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Inquiries ({unreadCount})</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {statusBanner && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-4 ${
              statusBanner.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: MENU MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
                  Manage Menu Items &amp; BHD Pricing
                </h2>
                <p className="text-sm text-neutral-600">
                  Changes made here update the public homepage, menu page, and WhatsApp order builder automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingForm({
                    ...EMPTY_MENU_FORM,
                    sortOrder: String(menuItems.length + 1),
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Food Item</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-neutral-200 rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#151519] relative">
                    <FoodImage src={item.imageUrl} alt={item.name} />
                    {!item.available && (
                      <span className="absolute top-3 left-3 bg-black/80 text-white text-xs font-semibold px-2.5 py-1 rounded-md">
                        Sold Out
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#0B0B0D]">
                          {item.name}
                        </h3>
                        <span className="font-mono text-sm font-bold text-[#FF6B00] tabular-nums shrink-0">
                          {formatBhd(item.priceBhd)}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                        {formatFilsLabel(item.priceBhd)} · {item.unit} · {item.category}
                      </p>
                      {item.description && (
                        <p className="text-xs text-neutral-600 mt-2.5 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingForm({
                            id: item.id,
                            name: item.name,
                            description: item.description,
                            priceBhd: item.priceBhd.toFixed(3),
                            unit: item.unit,
                            category: item.category,
                            imageUrl: item.imageUrl,
                            available: item.available,
                            sortOrder: String(item.sortOrder),
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-xs font-semibold text-[#0B0B0D] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteMenuItem(item.id, item.name)}
                            className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-2 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CONTACT & WHATSAPP SETTINGS */}
        {activeTab === 'contact' && (
          <div className="max-w-3xl bg-white border border-neutral-200 rounded-2xl p-7 sm:p-9">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D] mb-1">
              Business Contact &amp; WhatsApp Settings
            </h2>
            <p className="text-sm text-neutral-600 mb-6">
              Update your Bahrain phone number, WhatsApp ordering number, email, and hours. Updates reflect immediately on every page.
            </p>

            <form onSubmit={handleSaveContactSettings} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="set-bname"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Business Name
                  </label>
                  <input
                    id="set-bname"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.businessNameMax}
                    value={settingsForm.businessName}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, businessName: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="set-email"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Business Email
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.emailMax}
                    value={settingsForm.email}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, email: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="set-phone"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Contact Phone Number
                  </label>
                  <input
                    id="set-phone"
                    type="tel"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.phoneMax}
                    value={settingsForm.phoneNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, phoneNumber: e.target.value }))
                    }
                    placeholder="+973 3900 1234"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="set-wa"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    WhatsApp Ordering Number
                  </label>
                  <input
                    id="set-wa"
                    type="tel"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.phoneMax}
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, whatsappNumber: e.target.value }))
                    }
                    placeholder="+973 3900 1234"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="set-tagline"
                  className="block text-xs font-semibold text-neutral-700 mb-1.5"
                >
                  Tagline
                </label>
                <input
                  id="set-tagline"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.contactSettings.taglineMax}
                  value={settingsForm.tagline}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="set-address"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Address / Location
                  </label>
                  <input
                    id="set-address"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.addressMax}
                    value={settingsForm.address}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, address: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="set-hours"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Opening Hours
                  </label>
                  <input
                    id="set-hours"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.contactSettings.openingHoursMax}
                    value={settingsForm.openingHours}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, openingHours: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSettings ? 'Saving...' : 'Save Contact Information'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: CUSTOMER INQUIRIES */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
                Customer Inquiries
              </h2>
              <p className="text-sm text-neutral-600">
                Messages submitted through the Contact Us page.
              </p>
            </div>

            {loadingMessages ? (
              <div className="bg-white border border-neutral-200 rounded-2xl p-8 text-center text-sm text-neutral-500">
                Loading inquiries...
              </div>
            ) : messages.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center space-y-2">
                <Mail className="w-8 h-8 text-neutral-400 mx-auto" />
                <p className="text-sm font-semibold text-[#0B0B0D]">No inquiries yet</p>
                <p className="text-xs text-neutral-500">
                  Messages sent from the Contact Us form will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-sm text-[#0B0B0D]">
                          {msg.name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{msg.email}</span>
                        {msg.phone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{msg.phone}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            msg.status === 'new'
                              ? 'font-semibold text-[#FF6B00]'
                              : 'text-neutral-500'
                          }
                        >
                          {msg.status === 'new' ? 'Unread' : 'Read'}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMessageStatus(msg)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{msg.status === 'new' ? 'Mark Read' : 'Mark Unread'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete inquiry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ADD / EDIT MENU ITEM MODAL */}
      {editingForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingForm.id ? 'Edit Food Item' : 'Add New Food Item'}
        >
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
            <div className="px-6 py-4 bg-[#0B0B0D] text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {editingForm.id ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuItem} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="item-name"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Food Name *
                  </label>
                  <input
                    id="item-name"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.menuItem.nameMax}
                    value={editingForm.name}
                    onChange={(e) =>
                      setEditingForm((f) => (f ? { ...f, name: e.target.value } : f))
                    }
                    placeholder="e.g. Chicken Rotti"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-price"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Price in BHD * (0.300 = 300 Fils)
                  </label>
                  <input
                    id="item-price"
                    type="number"
                    step="0.001"
                    min="0.001"
                    max="1000"
                    required
                    value={editingForm.priceBhd}
                    onChange={(e) =>
                      setEditingForm((f) => (f ? { ...f, priceBhd: e.target.value } : f))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono focus:border-[#FF6B00] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="item-unit"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Quantity / Unit *
                  </label>
                  <input
                    id="item-unit"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.menuItem.unitMax}
                    value={editingForm.unit}
                    onChange={(e) =>
                      setEditingForm((f) => (f ? { ...f, unit: e.target.value } : f))
                    }
                    placeholder="1 piece"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-cat"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Category *
                  </label>
                  <input
                    id="item-cat"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.menuItem.categoryMax}
                    value={editingForm.category}
                    onChange={(e) =>
                      setEditingForm((f) => (f ? { ...f, category: e.target.value } : f))
                    }
                    placeholder="Savory Snacks"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-order"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Display Order
                  </label>
                  <input
                    id="item-order"
                    type="number"
                    min="0"
                    max="10000"
                    value={editingForm.sortOrder}
                    onChange={(e) =>
                      setEditingForm((f) => (f ? { ...f, sortOrder: e.target.value } : f))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono focus:border-[#FF6B00] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-desc"
                  className="block text-xs font-semibold text-neutral-700 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="item-desc"
                  rows={2}
                  maxLength={VALIDATION_LIMITS.menuItem.descriptionMax}
                  value={editingForm.description}
                  onChange={(e) =>
                    setEditingForm((f) => (f ? { ...f, description: e.target.value } : f))
                  }
                  placeholder="Short appetizing description..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none resize-none"
                />
              </div>

              {/* Food Image Upload + URL + Gallery Presets */}
              <div className="space-y-3 pt-2 border-t border-neutral-200">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="item-img-url"
                    className="block text-xs font-semibold text-neutral-700"
                  >
                    Food Picture *
                  </label>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0B0D] hover:bg-[#FF6B00] text-white text-xs font-semibold transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadProgress !== null
                        ? `Uploading ${uploadProgress}%`
                        : 'Upload Picture'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-4 aspect-[4/3] rounded-xl overflow-hidden bg-[#151519] border border-neutral-200">
                    <FoodImage
                      src={editingForm.imageUrl}
                      alt={editingForm.name || 'Preview'}
                    />
                  </div>
                  <div className="sm:col-span-8 space-y-2.5">
                    <input
                      id="item-img-url"
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.menuItem.imageUrlMax}
                      value={editingForm.imageUrl}
                      onChange={(e) =>
                        setEditingForm((f) => (f ? { ...f, imageUrl: e.target.value } : f))
                      }
                      placeholder="https://... or /src/assets/images/..."
                      className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs focus:border-[#FF6B00] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-neutral-500 inline-flex items-center gap-1 mr-1">
                        <ImageIcon className="w-3 h-3" /> Presets:
                      </span>
                      {PRESET_FOOD_IMAGES.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setEditingForm((f) =>
                              f ? { ...f, imageUrl: preset.url } : f
                            )
                          }
                          className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                            editingForm.imageUrl === preset.url
                              ? 'border-[#FF6B00] bg-orange-50 text-[#FF6B00]'
                              : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingForm.available}
                  onChange={(e) =>
                    setEditingForm((f) =>
                      f ? { ...f, available: e.target.checked } : f
                    )
                  }
                  className="w-4 h-4 accent-[#FF6B00] rounded"
                />
                <span>Available for WhatsApp orders</span>
              </label>

              <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingForm(null)}
                  className="px-4 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingItem ? 'Saving...' : 'Save Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
