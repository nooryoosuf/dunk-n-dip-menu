import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CloudUpload,
  Download,
  ExternalLink,
  Flame,
  FolderPlus,
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { useMenuData, type ItemDraft } from '../context/MenuDataContext';
import { formatMVR } from '../services/menuService';
import { FoodImage } from '../components/FoodImage';
import { SpiceIndicator } from '../components/SpiceIndicator';
import { compressImageFile, downloadMenuJson, publishMenuToGitHub } from '../utils/adminHelpers';
import type { MenuCategory, MenuDataset, MenuGroup, MenuItem } from '../types/menu';

const PIN_STORAGE_KEY = 'dunkndip_admin_pin';
const GH_STORAGE_KEY = 'dunkndip_admin_gh_cfg';
const DEFAULT_PIN = '1234';

type AdminTab = 'items' | 'categories' | 'publish';

const EMPTY_DRAFT: ItemDraft = {
  name: '',
  description: '',
  categorySlug: '',
  price: 0,
  halfPrice: null,
  spiceLevel: 0,
  isTopSeller: false,
  isNew: false,
  isOutOfStock: false,
  image: null,
};

export function AdminPage() {
  const {
    dataset,
    categories,
    items,
    hasLocalChanges,
    addItem,
    updateItem,
    deleteItem,
    addCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
    importDataset,
    resetToDefault,
    markPublished,
  } = useMenuData();

  // Lightweight PIN gate
  const [storedPin, setStoredPin] = useState<string>(() => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;
    } catch {
      return DEFAULT_PIN;
    }
  });
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Navigation & filters
  const [tab, setTab] = useState<AdminTab>('items');
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [toast, setToast] = useState<string | null>(null);

  // Item Editor Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ItemDraft>(EMPTY_DRAFT);
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Category Editor state
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState<MenuGroup>('food');
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatGroup, setEditCatGroup] = useState<MenuGroup>('food');

  // Publish & Settings state
  const [ghConfig, setGhConfig] = useState<{ owner: string; repo: string; branch: string; token: string }>(() => {
    try {
      const saved = localStorage.getItem(GH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { owner: 'nooryoosuf', repo: 'dunk-n-dip-menu', branch: 'main', token: '' };
  });
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [newPin, setNewPin] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterCat !== 'all' && item.categorySlug !== filterCat) return false;
      if (q) {
        return `${item.name} ${item.categoryName} ${item.description}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [items, search, filterCat]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === storedPin) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Default is 1234.');
    }
  };

  const openAddItem = () => {
    setEditingId(null);
    setDraft({
      ...EMPTY_DRAFT,
      categorySlug: filterCat !== 'all' ? filterCat : categories[0]?.slug || '',
    });
    setEditorOpen(true);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingId(item.id);
    setDraft({
      name: item.name,
      description: item.description,
      categorySlug: item.categorySlug,
      price: item.price,
      halfPrice: item.halfPrice,
      spiceLevel: item.spiceLevel,
      isTopSeller: item.isTopSeller,
      isNew: item.isNew,
      isOutOfStock: item.isOutOfStock,
      image: item.image,
    });
    setEditorOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    if (editingId !== null) {
      updateItem(editingId, draft);
      showToast(`Updated "${draft.name.trim()}"`);
    } else {
      addItem(draft);
      showToast(`Added "${draft.name.trim()}"`);
    }
    setEditorOpen(false);
  };

  const handleDeleteItem = (item: MenuItem) => {
    if (!window.confirm(`Remove "${item.name}" from the menu?`)) return;
    deleteItem(item.id);
    showToast(`Removed "${item.name}"`);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const dataUrl = await compressImageFile(file);
      setDraft((prev) => ({ ...prev, image: dataUrl }));
    } catch {
      showToast('Could not process that image file.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName, newCatGroup);
    showToast(`Added category "${newCatName.trim()}"`);
    setNewCatName('');
  };

  const startEditCategory = (cat: MenuCategory) => {
    setEditingCatSlug(cat.slug);
    setEditCatName(cat.name);
    setEditCatGroup(cat.group);
  };

  const saveEditCategory = (slug: string) => {
    if (!editCatName.trim()) return;
    updateCategory(slug, { name: editCatName, group: editCatGroup });
    setEditingCatSlug(null);
    showToast('Category updated');
  };

  const handleDeleteCategory = (cat: MenuCategory) => {
    const msg =
      cat.count > 0
        ? `Delete "${cat.name}" and its ${cat.count} menu items?`
        : `Delete empty category "${cat.name}"?`;
    if (!window.confirm(msg)) return;
    deleteCategory(cat.slug);
    if (filterCat === cat.slug) setFilterCat('all');
    showToast(`Deleted "${cat.name}"`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as MenuDataset;
      if (!Array.isArray(parsed.items) || !Array.isArray(parsed.categories)) {
        throw new Error('Invalid format');
      }
      importDataset(parsed);
      showToast(`Imported ${parsed.items.length} items`);
    } catch {
      showToast('Invalid menuData.json file');
    } finally {
      e.target.value = '';
    }
  };

  const handlePublishGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ghConfig.token.trim()) {
      setPublishMessage({ type: 'err', text: 'Please enter your GitHub Personal Access Token.' });
      return;
    }
    setPublishing(true);
    setPublishMessage(null);
    try {
      localStorage.setItem(GH_STORAGE_KEY, JSON.stringify(ghConfig));
      await publishMenuToGitHub(dataset, ghConfig);
      markPublished();
      setPublishMessage({
        type: 'ok',
        text: 'Published to GitHub! Live site will refresh in ~30 seconds.',
      });
    } catch (err) {
      setPublishMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to publish to GitHub.',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      showToast('PIN must be at least 4 digits');
      return;
    }
    try {
      localStorage.setItem(PIN_STORAGE_KEY, newPin.trim());
    } catch {
      // ignore
    }
    setStoredPin(newPin.trim());
    setNewPin('');
    showToast('Admin PIN updated');
  };

  // PIN Lock Screen
  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] px-4">
        <form
          onSubmit={handleUnlock}
          className="glass-card w-full max-w-sm rounded-[28px] p-7 text-center"
        >
          <img src={BRAND.logos.primary} alt={BRAND.name} className="mx-auto h-9 w-auto" />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-[#2A1810]">Menu Admin</h1>
          <p className="mt-1 text-xs text-[#685042]">Enter PIN to manage items, prices &amp; categories</p>

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              setPinError('');
            }}
            placeholder="Enter PIN (default: 1234)"
            className="mt-5 w-full rounded-2xl border border-[#2A1810]/12 bg-white px-4 py-3 text-center text-base font-semibold tracking-[0.2em] text-[#2A1810] placeholder:tracking-normal placeholder:font-normal placeholder:text-[#937C6D] focus:border-[#4A2511] focus:outline-none"
          />

          {pinError && <p className="mt-2 text-xs font-semibold text-[#C93B2B]">{pinError}</p>}

          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-[#4A2511] py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5B2E16]"
          >
            Unlock Portal
          </button>

          <Link
            to="/"
            className="mt-4 inline-block text-xs font-semibold text-[#685042] hover:text-[#2A1810]"
          >
            ← Back to Digital Menu
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] pb-16 text-[#2A1810]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#2A1810]/[0.08] bg-[#FAF6F0]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src={BRAND.logos.primary} alt={BRAND.name} className="h-7 w-auto" />
            <div>
              <h1 className="font-display text-base font-extrabold leading-none text-[#2A1810] sm:text-lg">
                Menu Admin
              </h1>
              <p className="mt-0.5 text-[11px] text-[#685042]">
                {items.length} dishes · {categories.length} categories
                {hasLocalChanges && (
                  <span className="ml-2 rounded-full bg-[#DFAD76]/35 px-2 py-0.5 font-semibold text-[#4A2511]">
                    Saved locally
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#2A1810] border border-[#2A1810]/10 hover:border-[#4A2511]"
            >
              <span>View Menu</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#B56E2E]" />
            </Link>

            <button
              type="button"
              onClick={() => setTab('publish')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A2511] px-4 py-2 text-xs font-semibold text-[#FAF6F0] hover:bg-[#5B2E16]"
            >
              <CloudUpload className="h-3.5 w-3.5 text-[#DFAD76]" />
              <span>Publish</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                setPinInput('');
              }}
              title="Lock admin"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#685042] border border-[#2A1810]/10 hover:text-[#2A1810]"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 pb-2.5 sm:px-6">
          {(
            [
              { id: 'items', label: `Menu Items (${items.length})` },
              { id: 'categories', label: `Categories (${categories.length})` },
              { id: 'publish', label: 'Publish & Backup' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === t.id
                  ? 'bg-[#2A1810] text-[#FAF6F0]'
                  : 'text-[#685042] hover:bg-[#2A1810]/[0.05] hover:text-[#2A1810]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {/* TAB 1: MENU ITEMS */}
        {tab === 'items' && (
          <div>
            {/* Controls */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#B56E2E]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search dishes..."
                    className="w-full rounded-full border border-[#2A1810]/10 bg-white py-2.5 pr-4 pl-10 text-sm text-[#2A1810] placeholder:text-[#937C6D] focus:border-[#4A2511] focus:outline-none"
                  />
                </div>

                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="rounded-full border border-[#2A1810]/10 bg-white px-4 py-2.5 text-sm font-medium text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                >
                  <option value="all">All Categories ({items.length})</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name} ({cat.count})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openAddItem}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#4A2511] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-sm transition-colors hover:bg-[#5B2E16]"
              >
                <Plus className="h-4 w-4 text-[#DFAD76]" />
                Add Dish
              </button>
            </div>

            {/* Items List */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className={`glass-card flex items-center gap-3 rounded-2xl p-3 ${
                    item.isOutOfStock ? 'opacity-60' : ''
                  }`}
                >
                  <FoodImage
                    src={item.imageMedium || item.image}
                    alt={item.name}
                    categorySlug={item.categorySlug}
                    group={item.group}
                    compact
                    className="h-16 w-16 shrink-0 rounded-xl"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate font-display text-sm font-bold text-[#2A1810]">
                        {item.name}
                      </p>
                      {item.isTopSeller && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-[#B56E2E] text-[#B56E2E]" />
                      )}
                      {item.isNew && <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B56E2E]" />}
                      {item.spiceLevel > 0 && <SpiceIndicator level={item.spiceLevel} size="xs" />}
                      {item.isOutOfStock && (
                        <span className="rounded-full bg-[#2A1810]/10 px-2 py-0.5 text-[10px] font-semibold text-[#685042]">
                          Hidden
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] font-medium text-[#937C6D]">{item.categoryName}</p>
                    <p className="mt-0.5 text-xs font-bold text-[#2A1810]">
                      {formatMVR(item.price)}
                      {item.halfPrice !== null && (
                        <span className="ml-1.5 font-medium text-[#685042]">
                          · Half {formatMVR(item.halfPrice)}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditItem(item)}
                      aria-label={`Edit ${item.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2A1810] border border-[#2A1810]/10 hover:border-[#4A2511]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item)}
                      aria-label={`Delete ${item.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#C93B2B] border border-[#2A1810]/10 hover:border-[#C93B2B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {tab === 'categories' && (
          <div className="max-w-3xl space-y-6">
            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="glass-card rounded-3xl p-5">
              <h2 className="font-display text-lg font-bold text-[#2A1810]">Add Category</h2>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Milkshakes, Pastas..."
                  className="flex-1 rounded-full border border-[#2A1810]/12 bg-white px-4 py-2.5 text-sm text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                />
                <select
                  value={newCatGroup}
                  onChange={(e) => setNewCatGroup(e.target.value as MenuGroup)}
                  className="rounded-full border border-[#2A1810]/12 bg-white px-4 py-2.5 text-sm font-medium text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                >
                  <option value="desserts">Desserts</option>
                  <option value="food">Food</option>
                  <option value="drinks">Drinks</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#4A2511] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#5B2E16]"
                >
                  <FolderPlus className="h-4 w-4 text-[#DFAD76]" />
                  Add
                </button>
              </div>
            </form>

            {/* Categories List */}
            <div className="space-y-2">
              {categories.map((cat, idx) => {
                const isEditing = editingCatSlug === cat.slug;
                return (
                  <div
                    key={cat.slug}
                    className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
                  >
                    {isEditing ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="flex-1 rounded-full border border-[#4A2511] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#2A1810] focus:outline-none"
                        />
                        <select
                          value={editCatGroup}
                          onChange={(e) => setEditCatGroup(e.target.value as MenuGroup)}
                          className="rounded-full border border-[#2A1810]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#2A1810]"
                        >
                          <option value="desserts">Desserts</option>
                          <option value="food">Food</option>
                          <option value="drinks">Drinks</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => saveEditCategory(cat.slug)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#4A2511] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCatSlug(null)}
                          className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#685042]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="font-display text-sm font-bold text-[#2A1810]">{cat.name}</p>
                          <p className="text-xs text-[#685042]">
                            <span className="capitalize">{cat.group}</span> · {cat.count}{' '}
                            {cat.count === 1 ? 'item' : 'items'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveCategory(cat.slug, 'up')}
                            aria-label="Move up"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#685042] border border-[#2A1810]/10 disabled:opacity-35"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === categories.length - 1}
                            onClick={() => moveCategory(cat.slug, 'down')}
                            aria-label="Move down"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#685042] border border-[#2A1810]/10 disabled:opacity-35"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#2A1810] border border-[#2A1810]/10"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            aria-label={`Delete ${cat.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#C93B2B] border border-[#2A1810]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PUBLISH & BACKUP */}
        {tab === 'publish' && (
          <div className="grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
            {/* Direct GitHub Pages Publish */}
            <form onSubmit={handlePublishGitHub} className="glass-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-[#2A1810]">
                Publish to Live Site
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#685042]">
                Edits save instantly in this browser for preview. To push changes live for all
                customers on GitHub Pages, enter a GitHub token with <code>contents:write</code>{' '}
                permission.
              </p>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#685042]">Owner</label>
                    <input
                      type="text"
                      value={ghConfig.owner}
                      onChange={(e) => setGhConfig({ ...ghConfig, owner: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3 py-2 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#685042]">Repository</label>
                    <input
                      type="text"
                      value={ghConfig.repo}
                      onChange={(e) => setGhConfig({ ...ghConfig, repo: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3 py-2 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#685042]">
                    GitHub Personal Access Token
                  </label>
                  <input
                    type="password"
                    value={ghConfig.token}
                    onChange={(e) => setGhConfig({ ...ghConfig, token: e.target.value })}
                    placeholder="github_pat_..."
                    className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3 py-2 text-xs font-medium"
                  />
                </div>

                {publishMessage && (
                  <p
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      publishMessage.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-red-50 text-[#C93B2B]'
                    }`}
                  >
                    {publishMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={publishing}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4A2511] py-3 text-sm font-semibold text-[#FAF6F0] hover:bg-[#5B2E16] disabled:opacity-50"
                >
                  <CloudUpload className="h-4 w-4 text-[#DFAD76]" />
                  {publishing ? 'Publishing...' : 'Publish Menu Live'}
                </button>
              </div>
            </form>

            {/* Backup, Import & PIN Settings */}
            <div className="space-y-5">
              <div className="glass-card rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-[#2A1810]">Backup &amp; JSON</h2>
                <p className="mt-1 text-xs text-[#685042]">
                  Download <code>menuData.json</code> to commit manually, or import a saved backup.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadMenuJson(dataset)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2A1810] px-4 py-2 text-xs font-semibold text-[#FAF6F0]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#DFAD76]" />
                    Export JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#2A1810] border border-[#2A1810]/12"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#B56E2E]" />
                    Import JSON
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Discard local edits and restore default menu?')) {
                        resetToDefault();
                        showToast('Restored default menu');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#C93B2B] border border-[#C93B2B]/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              <form onSubmit={handleChangePin} className="glass-card rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-[#2A1810]">Change Admin PIN</h2>
                <div className="mt-3 flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="New 4+ digit PIN"
                    className="flex-1 rounded-full border border-[#2A1810]/12 bg-white px-4 py-2 text-xs font-semibold"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#4A2511] px-4 py-2 text-xs font-semibold text-[#FAF6F0]"
                  >
                    Save PIN
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ADD / EDIT DISH MODAL */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1810]/45 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSaveItem}
            onClick={(e) => e.stopPropagation()}
            className="glass-sheet max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px] sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#2A1810]">
                {editingId !== null ? 'Edit Dish' : 'Add New Dish'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE5D8] text-[#2A1810]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Photo Upload + URL */}
              <div className="flex items-center gap-4 rounded-2xl bg-white/80 p-3 border border-[#2A1810]/[0.07]">
                <FoodImage
                  src={draft.image}
                  alt={draft.name || 'Preview'}
                  categorySlug={draft.categorySlug}
                  compact
                  className="h-20 w-20 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImg}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#4A2511] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0]"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-[#DFAD76]" />
                      {uploadingImg ? 'Processing...' : 'Upload Photo'}
                    </button>
                    {draft.image && (
                      <button
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, image: null }))}
                        className="rounded-full bg-[#EFE5D8] px-3 py-1.5 text-xs font-semibold text-[#685042]"
                      >
                        Remove
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </div>
                  <input
                    type="text"
                    value={draft.image && !draft.image.startsWith('data:') ? draft.image : ''}
                    onChange={(e) => setDraft((p) => ({ ...p, image: e.target.value || null }))}
                    placeholder="Or paste image URL (https://...)"
                    className="w-full rounded-xl border border-[#2A1810]/10 bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#2A1810] placeholder:text-[#937C6D] focus:border-[#4A2511] focus:outline-none"
                  />
                </div>
              </div>

              {/* Name & Category */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#685042]">Dish Name *</label>
                  <input
                    required
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Belgian Classic Brownie"
                    className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3.5 py-2.5 text-sm font-medium text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#685042]">Category *</label>
                  <select
                    required
                    value={draft.categorySlug}
                    onChange={(e) => setDraft((p) => ({ ...p, categorySlug: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3.5 py-2.5 text-sm font-medium text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price & Half Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#685042]">Price (MVR) *</label>
                  <input
                    required
                    type="number"
                    step="0.5"
                    min="0"
                    value={draft.price}
                    onChange={(e) => setDraft((p) => ({ ...p, price: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#685042]">
                    Half &amp; Half Price (optional)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={draft.halfPrice ?? ''}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        halfPrice: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="For pizzas"
                    className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3.5 py-2.5 text-sm font-medium text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-[#685042]">Description</label>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short appetizing description..."
                  className="mt-1 w-full rounded-xl border border-[#2A1810]/12 bg-white px-3.5 py-2.5 text-sm text-[#2A1810] focus:border-[#4A2511] focus:outline-none"
                />
              </div>

              {/* Spicy Level Selector (0 to 3 Fire Icons) */}
              <div>
                <label className="text-xs font-semibold text-[#685042]">
                  Spicy Level (shown as 1–3 fire icons)
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {([0, 1, 2, 3] as const).map((lvl) => {
                    const active = draft.spiceLevel === lvl;
                    const labels = ['None', 'Mild', 'Hot', 'Extra'];
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, spiceLevel: lvl }))}
                        className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 text-xs font-semibold ${
                          active
                            ? 'border-[#4A2511] bg-[#4A2511] text-[#FAF6F0]'
                            : 'border-[#2A1810]/10 bg-white text-[#685042] hover:border-[#C93B2B]/40'
                        }`}
                      >
                        {lvl === 0 ? (
                          <span className="text-xs">Off</span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5">
                            {Array.from({ length: lvl }).map((_, i) => (
                              <Flame
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  active
                                    ? 'fill-[#DFAD76] text-[#DFAD76]'
                                    : 'fill-[#C93B2B] text-[#C93B2B]'
                                }`}
                              />
                            ))}
                          </span>
                        )}
                        <span className="text-[10px] opacity-85">{labels[lvl]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Badges / Visibility */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, isTopSeller: !p.isTopSeller }))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    draft.isTopSeller
                      ? 'border-[#4A2511] bg-[#4A2511] text-[#FAF6F0]'
                      : 'border-[#2A1810]/12 bg-white text-[#685042]'
                  }`}
                >
                  <Star className="h-3.5 w-3.5" />
                  Popular
                </button>

                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, isNew: !p.isNew }))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    draft.isNew
                      ? 'border-[#4A2511] bg-[#4A2511] text-[#FAF6F0]'
                      : 'border-[#2A1810]/12 bg-white text-[#685042]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  New
                </button>

                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, isOutOfStock: !p.isOutOfStock }))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    draft.isOutOfStock
                      ? 'border-[#C93B2B] bg-[#C93B2B] text-white'
                      : 'border-[#2A1810]/12 bg-white text-[#685042]'
                  }`}
                >
                  Hide (Out of Stock)
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#2A1810]/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#685042] border border-[#2A1810]/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4A2511] px-6 py-2.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#5B2E16]"
              >
                {editingId !== null ? 'Save Changes' : 'Add to Menu'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast feedback */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#2A1810] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
