import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Upload, Utensils, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import { FOOD_IMAGES, PRESET_FOOD_IMAGE_OPTIONS } from '../demo/seedData.ts';
import type { DemoMenuItem, FoodType } from '../types/index.ts';
import { getImageUrl } from '../utils/imageUtils';
export function MenuPage() {
  const { state, addMenuItem, updateMenuItem, deleteMenuItem } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [foodTypeFilter, setFoodTypeFilter] = useState<'ALL' | FoodType>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DemoMenuItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('120');
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id || 'cat_1');
  const [foodType, setFoodType] = useState<FoodType>('VEG');
  const [departmentId, setDepartmentId] = useState(state.departments[0]?.id || 'dept_main');
  const [preparationTime, setPreparationTime] = useState('15');
  const [image, setImage] = useState<string>(FOOD_IMAGES.biriyani);
  const [isAvailable, setIsAvailable] = useState(true);

  const filteredItems = useMemo(() => {
    return state.menuItems.filter((item) => {
      if (categoryFilter !== 'ALL' && item.categoryId !== categoryFilter) return false;
      if (foodTypeFilter !== 'ALL' && item.foodType !== foodTypeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !item.name.toLowerCase().includes(q) &&
          !item.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [state.menuItems, categoryFilter, foodTypeFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setPrice('120');
    setCategoryId(state.categories[0]?.id || 'cat_1');
    setFoodType('VEG');
    setDepartmentId(state.departments[2]?.id || state.departments[0]?.id || 'dept_main');
    setPreparationTime('15');
    setImage(FOOD_IMAGES.friedRice);
    setIsAvailable(true);
    setModalOpen(true);
  };

  const openEdit = (item: DemoMenuItem) => {
    setEditing(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(String(item.price));
    setCategoryId(item.categoryId);
    setFoodType(item.foodType);
    setDepartmentId(item.departmentId);
    setPreparationTime(String(item.preparationTime));
    setImage(item.image || FOOD_IMAGES.friedRice);
    setIsAvailable(item.isAvailable);
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<DemoMenuItem, 'id'> = {
      name: name.trim(),
      description: description.trim(),
      price: Math.max(0, Number(price) || 0),
      categoryId,
      foodType,
      departmentId,
      preparationTime: Math.max(1, Number(preparationTime) || 10),
      image,
      isAvailable,
    };
    if (editing) {
      updateMenuItem(editing.id, payload);
    } else {
      addMenuItem(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Menu Management ({state.menuItems.length} Dishes · {state.categories.length} Categories)
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Add, edit, price, categorize, and toggle dish availability with instant POS & localStorage sync.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Food Item</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-600 focus:outline-none"
          >
            <option value="ALL">All 16 Categories</option>
            {state.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
            {(['ALL', 'VEG', 'NON_VEG', 'EGG'] as const).map((ft) => (
              <button
                key={ft}
                type="button"
                onClick={() => setFoodTypeFilter(ft)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  foodTypeFilter === ft
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ft === 'ALL' ? 'All' : ft === 'NON_VEG' ? 'Non-Veg' : ft === 'VEG' ? 'Veg' : 'Egg'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No menu items match your search or category filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const category = state.categories.find((c) => c.id === item.categoryId);
            const dept = state.departments.find((d) => d.id === item.departmentId);

            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div className="relative h-40 bg-slate-100">
                  {item.image ? (
                    <img
  src={getImageUrl(item.image)}
  alt={item.name}
  referrerPolicy="no-referrer"
  className="h-full w-full object-cover"
  onError={(e) => {
    e.currentTarget.style.display = 'none';
  }}
/>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Utensils className="h-8 w-8" />
                    </div>
                  )}
                  {!item.isAvailable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-xs font-semibold uppercase tracking-wider text-white">
                      Out of Stock
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {item.name}
                    </h3>
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {sym}
                      {item.price}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    {category?.name || 'Menu'} ·{' '}
                    <span
                      className={
                        item.foodType === 'VEG'
                          ? 'text-emerald-700 font-medium'
                          : item.foodType === 'EGG'
                          ? 'text-amber-700 font-medium'
                          : 'text-red-700 font-medium'
                      }
                    >
                      {item.foodType === 'NON_VEG' ? 'Non-Veg' : item.foodType === 'VEG' ? 'Veg' : 'Egg'}
                    </span>{' '}
                    · {dept?.name || 'Kitchen'}
                  </p>

                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => updateMenuItem(item.id, { isAvailable: !item.isAvailable })}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        item.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Out of Stock'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        title="Edit item"
                        className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMenuItem(item.id)}
                        title="Delete item"
                        className="rounded border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Food Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {editing ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Item Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Butter Chicken"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Price ({sym})</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Food Type</label>
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value as FoodType)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="VEG">VEG</option>
                    <option value="NON_VEG">NON_VEG</option>
                    <option value="EGG">EGG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Kitchen Department
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {state.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Preset Dish Photo
                  </label>
                  <select
                    value={PRESET_FOOD_IMAGE_OPTIONS.some((p) => p.url === image) ? image : ''}
                    onChange={(e) => {
                      if (e.target.value) setImage(e.target.value);
                    }}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="">Custom Uploaded Image</option>
                    {PRESET_FOOD_IMAGE_OPTIONS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Or Upload Food Photo
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-4 w-4" />
                    <span>Choose Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Item Available for Ordering</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    {editing ? 'Save Changes' : 'Add Dish'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
