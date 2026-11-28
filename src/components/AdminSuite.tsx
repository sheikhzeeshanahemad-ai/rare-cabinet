import React from 'react';
import { Download, Minus, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  ActivityLog,
  Category,
  Department,
  HeroSettings,
  Order,
  OrderStatus,
  Product,
  ToneKey,
} from '../types';
import { TONE_LABELS } from '../data/defaults';
import { compressImageFile, formatINR } from '../utils/storage';

interface AdminSuiteProps {
  products: Product[];
  heroSettings: HeroSettings;
  orders: Order[];
  activityLogs: ActivityLog[];
  onSaveProduct: (product: Omit<Product, 'id' | 'rating' | 'reviews'>, editId?: number) => void;
  onAdjustStock: (id: number, delta: number) => void;
  onDeleteProduct: (id: number) => void;
  onSaveHero: (nextHero: HeroSettings) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetDefaults: () => void;
  onExportBackup: () => void;
  onExitAdmin: () => void;
  onLogout: () => void;
}

export const AdminSuite: React.FC<AdminSuiteProps> = ({
  products,
  heroSettings,
  orders,
  activityLogs,
  onSaveProduct,
  onAdjustStock,
  onDeleteProduct,
  onSaveHero,
  onUpdateOrderStatus,
  onResetDefaults,
  onExportBackup,
  onExitAdmin,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = React.useState<'inventory' | 'hero' | 'orders'>('inventory');
  const [adminSearch, setAdminSearch] = React.useState('');

  // Product Form State
  const [editId, setEditId] = React.useState<number | undefined>(undefined);
  const [name, setName] = React.useState('');
  const [department, setDepartment] = React.useState<Department>('men');
  const [category, setCategory] = React.useState<Category>('sunglasses');
  const [price, setPrice] = React.useState('');
  const [oldPrice, setOldPrice] = React.useState('');
  const [stock, setStock] = React.useState('12');
  const [color, setColor] = React.useState('#081f5c');
  const [tone, setTone] = React.useState<ToneKey>('navy');
  const [material, setMaterial] = React.useState('Full-Grain Calfskin & Brushed Brass');
  const [dimensions, setDimensions] = React.useState('Standard Atelier Sizing');
  const [origin, setOrigin] = React.useState('Florence, Italy');
  const [desc, setDesc] = React.useState('');
  const [imageData, setImageData] = React.useState('');

  // Hero Form State
  const [heroForm, setHeroForm] = React.useState<HeroSettings>(heroSettings);

  React.useEffect(() => {
    setHeroForm(heroSettings);
  }, [heroSettings]);

  const resetProductForm = () => {
    setEditId(undefined);
    setName('');
    setDepartment('men');
    setCategory('sunglasses');
    setPrice('');
    setOldPrice('');
    setStock('12');
    setColor('#081f5c');
    setTone('navy');
    setMaterial('Full-Grain Calfskin & Brushed Brass');
    setDimensions('Standard Atelier Sizing');
    setOrigin('Florence, Italy');
    setDesc('');
    setImageData('');
  };

  const handleStartEdit = (p: Product) => {
    setEditId(p.id);
    setName(p.name);
    setDepartment(p.department);
    setCategory(p.category);
    setPrice(String(p.price));
    setOldPrice(String(p.oldPrice));
    setStock(String(p.stock));
    setColor(p.color);
    setTone(p.tone);
    setMaterial(p.material);
    setDimensions(p.dimensions);
    setOrigin(p.origin);
    setDesc(p.desc);
    setImageData(p.imageData || '');
  };

  const handleProductPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 800);
      setImageData(compressed);
    } catch {
      // Ignore invalid upload
    }
  };

  const handleHeroMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith('video/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setHeroForm((prev) => ({
          ...prev,
          mediaData: String(ev.target?.result ?? ''),
          mediaType: 'video',
        }));
      };
      reader.readAsDataURL(file);
    } else {
      try {
        const compressed = await compressImageFile(file, 1400);
        setHeroForm((prev) => ({
          ...prev,
          mediaData: compressed,
          mediaType: 'image',
        }));
      } catch {
        // Ignore
      }
    }
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) return;
    const numOld = parseFloat(oldPrice);
    const resolvedOld = !isNaN(numOld) && numOld > numPrice ? numOld : Math.round(numPrice * 1.25);

    onSaveProduct(
      {
        name: name.trim(),
        department,
        category,
        price: numPrice,
        oldPrice: resolvedOld,
        stock: Math.max(0, parseInt(stock, 10) || 0),
        color,
        accent: '#c59b27',
        tone,
        material: material.trim() || 'Atelier Grade Materials',
        dimensions: dimensions.trim() || 'Standard Atelier Sizing',
        origin: origin.trim() || 'Italy',
        finishes: [TONE_LABELS[tone].label + ' / Antique Gold'],
        imageData,
        desc: desc.trim(),
      },
      editId
    );
    resetProductForm();
  };

  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const grossRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const filteredInventory = products.filter((p) => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 pb-20 space-y-6">
      {/* Header Bar */}
      <div className="bg-[#111214] text-[#FAF9F6] border border-[#C59B27]/40 rounded-md p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#E4C773]">
            Rare Cabinet — Admin Control Suite
          </h1>
          <p className="text-xs text-[#A8A29E] mt-0.5">
            Manage vault inventory, campaign hero settings, and client order fulfillment
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#053d2c] hover:bg-[#042e21] text-white text-xs font-semibold rounded border border-[#C59B27]/40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={onExitAdmin}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/15 text-[#E4C773] text-xs font-semibold rounded cursor-pointer"
          >
            View Storefront
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-2 border border-[#6E0D25] text-[#FCA5A5] hover:bg-[#6E0D25] hover:text-white text-xs font-semibold rounded transition-colors cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Active SKUs', value: String(products.length) },
          { label: 'Total Vault Units', value: String(totalUnits) },
          { label: 'Low Stock (≤ 5)', value: String(lowStockCount) },
          { label: 'Orders Placed', value: String(orders.length) },
          { label: 'Gross Revenue', value: formatINR(grossRevenue) },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E5E0D5] rounded-md p-4">
            <div className="text-[11px] uppercase tracking-wider text-[#57534E]">{kpi.label}</div>
            <div className="text-2xl font-bold text-[#141416] mt-1 tabular-nums">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Suite Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-md w-fit">
        {[
          { id: 'inventory', label: 'Inventory Management' },
          { id: 'hero', label: 'Hero & Campaign' },
          { id: 'orders', label: 'Orders & Audit Log' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#141416] text-[#E4C773]'
                : 'text-[#57534E] hover:text-[#141416]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleProductSubmit}
            className="lg:col-span-4 bg-white border border-[#E5E0D5] rounded-md p-6 space-y-3.5"
          >
            <h2 className="font-serif text-xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-2.5">
              {editId ? `Edit Piece #${editId}` : 'Add New Piece'}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">Piece Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sovereign Emerald Chronograph"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Vault *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
                >
                  <option value="men">Gentlemen&apos;s Vault</option>
                  <option value="women">Ladies Vault</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
                >
                  <option value="sunglasses">Sunglasses</option>
                  <option value="watches">Timepieces</option>
                  <option value="purses">Purses &amp; Leather</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Compare Price (₹)</label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={oldPrice}
                  onChange={(e) => setOldPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Stock *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as ToneKey)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E5E0D5] rounded"
                >
                  {(Object.keys(TONE_LABELS) as ToneKey[]).map((tk) => (
                    <option key={tk} value={tk}>
                      {TONE_LABELS[tk].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">Color</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-9 p-0.5 bg-[#FAF9F6] border border-[#E5E0D5] rounded cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">
                Product Photo (Optional)
              </label>
              <label className="flex items-center justify-center gap-2 px-3 py-2.5 border border-dashed border-[#9E7B23] bg-[#FAF9F6] rounded text-xs font-medium text-[#141416] cursor-pointer hover:bg-[#F4F1EA]">
                <Upload className="w-3.5 h-3.5 text-[#9E7B23]" />
                <span>{imageData ? 'Replace Uploaded Photo' : 'Upload Studio Image'}</span>
                <input type="file" accept="image/*" onChange={handleProductPhoto} className="hidden" />
              </label>
              {imageData && (
                <div className="mt-2 flex items-center justify-between text-xs text-[#053d2c]">
                  <span>Custom photo ready</span>
                  <button
                    type="button"
                    onClick={() => setImageData('')}
                    className="text-[#6E0D25] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Describe materials, craftsmanship, and finishes..."
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
              >
                {editId ? 'Save Changes' : 'Add to Inventory'}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="px-4 py-2.5 border border-[#E5E0D5] text-xs font-semibold rounded cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Inventory Table */}
          <div className="lg:col-span-8 bg-white border border-[#E5E0D5] rounded-md p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-serif text-xl font-semibold text-[#141416]">
                Vault Stock Ledger
              </h2>
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Filter SKU or name..."
                className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E0D5] rounded w-56"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] text-[#57534E]">
                    <th className="py-2.5 pr-3 font-semibold">SKU</th>
                    <th className="py-2.5 pr-3 font-semibold">Piece</th>
                    <th className="py-2.5 pr-3 font-semibold">Vault</th>
                    <th className="py-2.5 pr-3 font-semibold">Price</th>
                    <th className="py-2.5 pr-3 font-semibold">Stock</th>
                    <th className="py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {filteredInventory.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 pr-3 font-mono text-[#57534E] tabular-nums">
                        #RC-{String(p.id).padStart(3, '0')}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#141416] max-w-[240px] truncate">
                        {p.name}
                      </td>
                      <td className="py-3 pr-3 text-[#57534E] whitespace-nowrap">
                        {p.department === 'men' ? 'Gentlemen' : 'Ladies'} · {p.category}
                      </td>
                      <td className="py-3 pr-3 font-semibold tabular-nums whitespace-nowrap">
                        {formatINR(p.price)}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(p.id, -1)}
                            aria-label="Decrease stock"
                            className="p-1 border border-[#E5E0D5] rounded hover:bg-[#EFECE4] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span
                            className={`w-7 text-center font-semibold tabular-nums ${
                              p.stock === 0
                                ? 'text-[#991B1B]'
                                : p.stock <= 5
                                ? 'text-[#9E7B23]'
                                : 'text-[#053d2c]'
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustStock(p.id, 1)}
                            aria-label="Increase stock"
                            className="p-1 border border-[#E5E0D5] rounded hover:bg-[#EFECE4] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(p)}
                          className="text-[#8B6208] hover:underline font-semibold mr-3 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="text-[#991B1B] hover:text-[#6E0D25] inline-flex items-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HERO & CAMPAIGN */}
      {activeTab === 'hero' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveHero({
              ...heroForm,
              couponCode: heroForm.couponCode.trim().toUpperCase(),
            });
          }}
          className="bg-white border border-[#E5E0D5] rounded-md p-6 max-w-2xl space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-2.5">
            Hero Banner &amp; Privilege Campaign
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#57534E] mb-1">
              Hero Background Media (Image or Video)
            </label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#9E7B23] bg-[#FAF9F6] rounded text-xs font-medium text-[#141416] cursor-pointer">
              <Upload className="w-4 h-4 text-[#9E7B23]" />
              <span>{heroForm.mediaData ? 'Replace Hero Media' : 'Upload Hero Image / Video'}</span>
              <input type="file" accept="image/*,video/*" onChange={handleHeroMedia} className="hidden" />
            </label>
            {heroForm.mediaData && (
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-[#053d2c]">Custom {heroForm.mediaType} active</span>
                <button
                  type="button"
                  onClick={() => setHeroForm((p) => ({ ...p, mediaData: '', mediaType: '' }))}
                  className="text-[#6E0D25] hover:underline cursor-pointer"
                >
                  Clear Media
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#57534E] mb-1">Campaign Headline</label>
            <input
              type="text"
              required
              value={heroForm.title}
              onChange={(e) => setHeroForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#57534E] mb-1">Campaign Subtitle</label>
            <input
              type="text"
              required
              value={heroForm.subtitle}
              onChange={(e) => setHeroForm((p) => ({ ...p, subtitle: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">Validity Notice</label>
              <input
                type="text"
                value={heroForm.validity}
                onChange={(e) => setHeroForm((p) => ({ ...p, validity: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">CTA Button Label</label>
              <input
                type="text"
                required
                value={heroForm.buttonText}
                onChange={(e) => setHeroForm((p) => ({ ...p, buttonText: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">Coupon Code</label>
              <input
                type="text"
                required
                value={heroForm.couponCode}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))
                }
                className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">Discount %</label>
              <input
                type="number"
                required
                min={1}
                max={90}
                value={heroForm.discountPct}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, discountPct: Number(e.target.value) || 20 }))
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">CTA Color</label>
              <input
                type="color"
                value={heroForm.buttonColor}
                onChange={(e) => setHeroForm((p) => ({ ...p, buttonColor: e.target.value }))}
                className="w-full h-9 p-0.5 bg-[#FAF9F6] border border-[#E5E0D5] rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">CTA Visible</label>
              <select
                value={heroForm.showButton}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, showButton: e.target.value as 'yes' | 'no' }))
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded"
              >
                <option value="yes">Visible</option>
                <option value="no">Hidden</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
          >
            Save &amp; Publish Hero Settings
          </button>
        </form>
      )}

      {/* TAB 3: ORDERS & AUDIT LOG */}
      {activeTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E5E0D5] rounded-md p-6">
            <h2 className="font-serif text-xl font-semibold text-[#141416] mb-4">
              Client Acquisitions ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-[#57534E]">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-[#EFECE4]">
                {orders.map((order) => (
                  <div key={order.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-[#6E0D25]">
                        #{order.id} · {order.time}
                      </div>
                      <div className="text-sm font-semibold text-[#141416] mt-0.5">
                        {order.customer} · <span className="tabular-nums">{formatINR(order.total)}</span>
                      </div>
                      <div className="text-xs text-[#57534E] mt-0.5 truncate max-w-md">
                        {order.itemsSummary}
                      </div>
                    </div>
                    <select
                      aria-label={`Order ${order.id} status`}
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E5E0D5] rounded cursor-pointer"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Inspecting">Inspecting</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E5E0D5] rounded-md p-6">
            <h2 className="font-serif text-xl font-semibold text-[#141416] mb-4">
              Vault Activity Log
            </h2>
            <div className="divide-y divide-[#EFECE4] max-h-[420px] overflow-y-auto text-xs">
              {activityLogs.map((log, idx) => (
                <div key={idx} className="py-2.5 flex justify-between gap-3">
                  <span className="text-[#141416]">{log.message}</span>
                  <span className="text-[#78716C] shrink-0 tabular-nums">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
