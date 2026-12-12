import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, Package } from 'lucide-react';
import { ClothingItem, Department, Size, ColorOption } from '../../types';
import { DEPARTMENT_CONFIG, DEPARTMENTS, FIT_TYPES, OCCASIONS } from '../../data/catalogConfig';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: ClothingItem) => Promise<void>;
  initialItem?: ClothingItem | null;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem
}) => {
  const isEditing = Boolean(initialItem);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [department, setDepartment] = useState<Exclude<Department, 'all'>>('sarees');
  const [category, setCategory] = useState(DEPARTMENT_CONFIG.sarees.categories[0]);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [fabric, setFabric] = useState('');
  const [description, setDescription] = useState('');
  const [careGuide, setCareGuide] = useState('');
  const [fitType, setFitType] = useState<ClothingItem['fitType']>('Regular Fit');
  const [occasion, setOccasion] = useState<ClothingItem['occasion']>('Festive');
  const [blouseIncluded, setBlouseIncluded] = useState(true);
  const [colorName, setColorName] = useState('Crimson Red');
  const [colorHex, setColorHex] = useState('#8B0000');
  const [imageUrl, setImageUrl] = useState('');
  const [tag, setTag] = useState<'New Arrival' | 'Bestseller' | 'Festive Special' | 'Handloom' | 'Sale'>('New Arrival');
  const [sizeStocks, setSizeStocks] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    department?: string;
    category?: string;
    price?: string;
    submit?: string;
  }>({});

  useEffect(() => {
    setFieldErrors({});
    if (initialItem) {
      setName(initialItem.name);
      setSku(initialItem.sku);
      setDepartment(initialItem.department === 'all' ? 'sarees' : (initialItem.department as Exclude<Department, 'all'>));
      setCategory(initialItem.category);
      setPrice(initialItem.price.toString());
      setOriginalPrice(initialItem.originalPrice ? initialItem.originalPrice.toString() : '');
      setFabric(initialItem.fabric || '');
      setDescription(initialItem.description || '');
      setCareGuide(initialItem.careGuide || '');
      setFitType(initialItem.fitType || 'Regular Fit');
      setOccasion(initialItem.occasion || 'Festive');
      setBlouseIncluded(Boolean(initialItem.blouseIncluded));
      setColorName(initialItem.colors?.[0]?.name || 'Crimson Red');
      setColorHex(initialItem.colors?.[0]?.hex || '#8B0000');
      setImageUrl(initialItem.images?.[0] || '');
      setTag(initialItem.tags?.[0] || 'New Arrival');

      const stockMap: Record<string, number> = {};
      initialItem.sizes.forEach((s) => {
        stockMap[s.size] = s.stock;
      });
      setSizeStocks(stockMap);
    } else {
      // New Garment defaults (no invented details or stock)
      setName('');
      setDepartment('sarees');
      setCategory(DEPARTMENT_CONFIG.sarees.categories[0]);
      setSku(`YB-SAR-${Math.floor(100 + Math.random() * 900)}`);
      setPrice('');
      setOriginalPrice('');
      setFabric('');
      setDescription('');
      setCareGuide('');
      setFitType('Regular Fit');
      setOccasion('Festive');
      setBlouseIncluded(true);
      setColorName('Crimson Red');
      setColorHex('#8B0000');
      setImageUrl('');
      setTag('New Arrival');

      const initialSizes: Record<string, number> = {};
      DEPARTMENT_CONFIG.sarees.sizes.forEach((s) => {
        initialSizes[s] = 0;
      });
      setSizeStocks(initialSizes);
    }
  }, [initialItem, isOpen]);

  // When department changes in create mode, sync category & sizes
  const handleDepartmentChange = (newDept: Exclude<Department, 'all'>) => {
    setDepartment(newDept);
    const cat = DEPARTMENT_CONFIG[newDept].categories[0];
    setCategory(cat);
    setFieldErrors((prev) => ({ ...prev, department: undefined, category: undefined }));

    if (!isEditing) {
      setSku(`YB-${newDept.toUpperCase().slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`);
      setBlouseIncluded(newDept === 'sarees');
      setCareGuide('');

      const newStocks: Record<string, number> = {};
      DEPARTMENT_CONFIG[newDept].sizes.forEach((s) => {
        newStocks[s] = 0;
      });
      setSizeStocks(newStocks);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: typeof fieldErrors = {};

    if (!name.trim()) {
      errors.name = 'Product name is required.';
    }
    if (!department) {
      errors.department = 'Department is required.';
    }
    if (!category.trim()) {
      errors.category = 'Category is required.';
    }
    const priceNum = Number(price);
    if (price.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
      errors.price = 'Enter a valid selling price (0 or more).';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const origPriceNum = originalPrice ? parseFloat(originalPrice) : undefined;
      const discount = origPriceNum && origPriceNum > priceNum
        ? Math.round(((origPriceNum - priceNum) / origPriceNum) * 100)
        : undefined;

      const currentSizes = DEPARTMENT_CONFIG[department].sizes.map((s) => ({
        size: s,
        stock: sizeStocks[s] !== undefined ? Math.max(0, Number(sizeStocks[s])) : 0
      }));

      const totalUnits = currentSizes.reduce((sum, s) => sum + s.stock, 0);

      const garment: ClothingItem = {
        id: initialItem?.id || `yb-${Date.now().toString().slice(-4)}`,
        sku: sku.trim() || `YB-${department.toUpperCase().slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`,
        name: name.trim(),
        department,
        category,
        price: priceNum,
        originalPrice: origPriceNum,
        discountPercent: discount,
        rating: initialItem?.rating ?? 0,
        reviewCount: initialItem?.reviewCount ?? 0,
        colors: [
          { name: colorName.trim() || 'Default', hex: colorHex }
        ],
        sizes: currentSizes,
        images: imageUrl.trim() ? [imageUrl.trim()] : (initialItem?.images || []),
        description: description.trim(),
        fabric: fabric.trim(),
        careGuide: careGuide.trim(),
        fitType: department === 'sarees' ? undefined : fitType,
        occasion,
        blouseIncluded: department === 'sarees' ? blouseIncluded : undefined,
        tags: initialItem ? initialItem.tags : (tag ? [tag] : []),
        inStockTotal: totalUnits,
        barcode: initialItem?.barcode || ''
      };

      await onSave(garment);
      onClose();
    } catch (err) {
      console.error('Failed to save product:', err);
      setFieldErrors({ submit: err instanceof Error ? err.message : 'Failed to save garment.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col relative text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 bg-stone-50 text-stone-900 flex items-center justify-between border-b border-stone-200 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-serif-display text-stone-900">
                {isEditing ? `Edit Garment: ${initialItem?.name}` : 'Add New Boutique Garment'}
              </h2>
              <p className="text-[11px] text-stone-500">
                Department categorization, pricing, fabric and inventory
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-500 hover:text-stone-900 border border-stone-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {/* Row 1: Title, SKU, Department */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Garment Title / Style Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Pure Tussar Handloom Saree"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                className={`w-full px-3 py-2 text-xs bg-stone-50 border rounded-xl focus:outline-none focus:bg-white text-stone-900 ${
                  fieldErrors.name ? 'border-rose-500 focus:border-rose-600' : 'border-stone-300 focus:border-amber-600'
                }`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                SKU Code
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>
          </div>

          {/* Row 2: Department & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Department *
              </label>
              <select
                value={department}
                onChange={(e) => handleDepartmentChange(e.target.value as Exclude<Department, 'all'>)}
                className={`w-full px-3 py-2 text-xs bg-stone-50 border rounded-xl focus:outline-none focus:bg-white font-medium text-stone-900 ${
                  fieldErrors.department ? 'border-rose-500 focus:border-rose-600' : 'border-stone-300 focus:border-amber-600'
                }`}
              >
                {DEPARTMENTS.filter(d => d.id !== 'all').map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
              {fieldErrors.department && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.department}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (fieldErrors.category) setFieldErrors((prev) => ({ ...prev, category: undefined }));
                }}
                className={`w-full px-3 py-2 text-xs bg-stone-50 border rounded-xl focus:outline-none focus:bg-white font-medium text-stone-900 ${
                  fieldErrors.category ? 'border-rose-500 focus:border-rose-600' : 'border-stone-300 focus:border-amber-600'
                }`}
              >
                {DEPARTMENT_CONFIG[department].categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.category}</p>
              )}
            </div>
          </div>

          {/* Row 3: Prices & Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 2450"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (fieldErrors.price) setFieldErrors((prev) => ({ ...prev, price: undefined }));
                }}
                className={`w-full px-3 py-2 text-xs font-mono font-bold bg-stone-50 border rounded-xl focus:outline-none focus:bg-white text-stone-900 ${
                  fieldErrors.price ? 'border-rose-500 focus:border-rose-600' : 'border-stone-300 focus:border-amber-600'
                }`}
              />
              {fieldErrors.price && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Original MRP (₹) (Optional)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 3200"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Badge / Tag
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              >
                <option value="New Arrival">New Arrival</option>
                <option value="Bestseller">Bestseller</option>
                <option value="Festive Special">Festive Special</option>
                <option value="Handloom">Handloom</option>
                <option value="Sale">Sale</option>
              </select>
            </div>
          </div>

          {/* Row 4: Fabric & Care Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Fabric & Weave (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Cotton, Rayon"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Care Instructions
              </label>
              <input
                type="text"
                value={careGuide}
                onChange={(e) => setCareGuide(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>
          </div>

          {/* Row 5: Fit type, Occasion, Blouse */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Occasion
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              >
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Fit Silhouette
              </label>
              <select
                value={fitType}
                onChange={(e) => setFitType(e.target.value as any)}
                disabled={department === 'sarees'}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white disabled:opacity-50 text-stone-900"
              >
                {FIT_TYPES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {department === 'sarees' && (
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={blouseIncluded}
                    onChange={(e) => setBlouseIncluded(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500 accent-amber-600"
                  />
                  <span>Includes Unstitched Blouse Piece</span>
                </label>
              </div>
            )}
          </div>

          {/* Row 6: Color & Image URL */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Color Name
              </label>
              <input
                type="text"
                placeholder="e.g. Royal Maroon"
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Color Swatch
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-10 h-8 rounded-lg border border-stone-300 cursor-pointer p-0.5 bg-stone-50"
                />
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Photo URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
              />
            </div>
          </div>

          {/* Row 7: Description */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Description & Styling Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide boutique product details..."
              className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:border-amber-600 focus:bg-white text-stone-900"
            />
          </div>

          {/* Row 8: Sizes & Stock Allocation */}
          <div className="p-4 bg-[#F5F5F7] rounded-2xl border border-[#E8E8ED]">
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-bold text-stone-900">
                Size Stock Allocation ({DEPARTMENT_CONFIG[department].label})
              </h4>
              <span className="text-[10px] text-stone-500">Allocated units for physical store</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {DEPARTMENT_CONFIG[department].sizes.map((s) => {
                const currentStock = sizeStocks[s] !== undefined ? sizeStocks[s] : 0;
                return (
                  <div key={s} className="bg-white p-2.5 rounded-xl border border-stone-200 text-center shadow-2xs">
                    <span className="block text-xs font-bold text-stone-900 mb-1">{s}</span>
                    <input
                      type="number"
                      min="0"
                      value={currentStock}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setSizeStocks((prev) => ({ ...prev, [s]: val }));
                      }}
                      className="w-full py-1 text-center font-mono font-bold text-xs border border-stone-200 rounded-lg focus:border-[#6D1A33] bg-stone-50 text-stone-900"
                    />
                    <div className="flex items-center justify-center gap-1 mt-1.5">
                      <button
                        type="button"
                        onClick={() => setSizeStocks((prev) => ({ ...prev, [s]: Math.max(0, currentStock + 5) }))}
                        className="px-1.5 py-0.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-mono rounded"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => setSizeStocks((prev) => ({ ...prev, [s]: Math.max(0, currentStock + 10) }))}
                        className="px-1.5 py-0.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-mono rounded"
                      >
                        +10
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal Footer */}
          {fieldErrors.submit && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {fieldErrors.submit}
            </p>
          )}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-50 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#6D1A33] hover:bg-[#561428] text-white font-bold rounded-xl text-xs shadow-md shadow-[#6D1A33]/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Publishing...' : (isEditing ? 'Save Changes' : 'Publish Garment')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
