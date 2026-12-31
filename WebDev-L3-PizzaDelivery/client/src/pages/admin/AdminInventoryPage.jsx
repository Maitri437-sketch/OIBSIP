import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Loader2,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  adjustAdminInventoryStock,
  createAdminInventoryItem,
  deleteAdminInventoryItem,
  fetchAdminInventory,
  fetchAlertSettings,
  triggerLowStockCheckNow,
  updateAdminInventoryItem,
  updateAlertSettings,
} from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'base', label: 'Pizza Bases' },
  { key: 'sauce', label: 'Sauces' },
  { key: 'cheese', label: 'Cheeses' },
  { key: 'vegetable', label: 'Vegetables' },
];

const emptyForm = {
  name: '',
  category: 'vegetable',
  stock: 20,
  unit: 'servings',
  lowStockThreshold: 10,
  unitPrice: 40,
};

const AdminInventoryPage = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [alertSettings, setAlertSettings] = useState({ enabled: true, recipientEmail: '' });
  const [savingSettings, setSavingSettings] = useState(false);
  const [runningCheck, setRunningCheck] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminInventory({
        category,
        lowStockOnly: lowOnly ? 'true' : undefined,
        search: search.trim() || undefined,
      });
      setItems(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load inventory.', 'error');
    } finally {
      setLoading(false);
    }
  }, [category, lowOnly, search, showToast]);

  useEffect(() => {
    const t = window.setTimeout(loadInventory, 180);
    return () => window.clearTimeout(t);
  }, [loadInventory]);

  useEffect(() => {
    fetchAlertSettings()
      .then((res) => setAlertSettings(res.data))
      .catch(() => {});
  }, []);

  const openAdd = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      stock: item.stock,
      unit: item.unit,
      lowStockThreshold: item.lowStockThreshold,
      unitPrice: item.unitPrice,
    });
    setModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Item name is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingItem) {
        const res = await updateAdminInventoryItem(editingItem._id, form);
        showToast(res.message || 'Item updated.', 'success');
      } else {
        const res = await createAdminInventoryItem(form);
        showToast(res.message || 'Item added.', 'success');
      }
      setModalOpen(false);
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAdjust = async (item, delta) => {
    try {
      const res = await adjustAdminInventoryStock(item._id, { delta });
      showToast(res.message, 'success', 2000);
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update stock.', 'error');
    }
  };

  const handleDelete = async (item) => {
    try {
      const res = await deleteAdminInventoryItem(item._id);
      showToast(res.message, 'info');
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await updateAlertSettings({
        enabled: alertSettings.enabled,
        recipientEmail: alertSettings.recipientEmail,
      });
      setAlertSettings(res.data);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save alert settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRunCheck = async () => {
    setRunningCheck(true);
    try {
      const res = await triggerLowStockCheckNow(true);
      showToast(res.message, 'info', 4500);
      loadInventory();
    } catch (err) {
      showToast(err.response?.data?.message || 'Check failed.', 'error');
    } finally {
      setRunningCheck(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
            Inventory <span className="text-gradient-ember">Management</span>
          </h1>
          <p className="mt-1 text-sm text-cream-400">
            Track bases, sauces, cheeses &amp; vegetables with automatic post-payment deduction
          </p>
        </div>

        <button type="button" onClick={openAdd} className="btn-ember px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Add Inventory Item
        </button>
      </div>

      {/* Alert Settings Panel */}
      <form
        onSubmit={handleSaveSettings}
        className="glass-panel flex flex-col gap-4 rounded-3xl p-5 lg:flex-row lg:items-end"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ember-400">
            <Bell className="h-4 w-4" />
            Automated Low-Stock Email Alerts (node-cron + Nodemailer)
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="email"
              value={alertSettings.recipientEmail || ''}
              onChange={(e) =>
                setAlertSettings((prev) => ({ ...prev, recipientEmail: e.target.value }))
              }
              placeholder="admin-alerts@crustandcraft.dev"
              className="flex-1 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
            />
            <label className="inline-flex items-center gap-2 text-xs font-medium text-cream-200">
              <input
                type="checkbox"
                checked={Boolean(alertSettings.enabled)}
                onChange={(e) =>
                  setAlertSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-ember-500"
              />
              Alerts Enabled
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={savingSettings} className="btn-glass px-4 py-2 text-xs">
            {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
          <button
            type="button"
            disabled={runningCheck}
            onClick={handleRunCheck}
            className="btn-ember px-4 py-2 text-xs"
          >
            {runningCheck ? 'Checking...' : 'Check & Alert Now'}
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="glass-panel space-y-3 rounded-3xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ingredients or SKU..."
              className="w-full rounded-full border border-white/10 bg-white/[0.05] py-2 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setLowOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              lowOnly
                ? 'border-tomato-400 bg-tomato-600/20 text-tomato-200'
                : 'border-white/10 bg-white/[0.04] text-cream-300'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Low-Stock Only
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === c.key
                  ? 'bg-ember-gradient text-cream-50 shadow-ember'
                  : 'bg-white/[0.04] text-cream-300 hover:bg-white/[0.09]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-panel overflow-hidden rounded-3xl">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-7 w-7 animate-spin text-ember-400" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-14 text-center text-sm text-cream-400">
            No inventory items match. Run <code className="rounded bg-white/10 px-1.5 text-ember-300">npm run seed</code> in <code className="rounded bg-white/10 px-1.5 text-ember-300">server/</code> or click Add Inventory Item.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-xs uppercase tracking-wider text-cream-500">
                  <th className="px-5 py-3.5">Ingredient</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Threshold</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-cream-50">{item.name}</p>
                      <p className="text-[11px] text-cream-500">{item.sku}</p>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-cream-300">{item.category}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdjust(item, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-cream-300 hover:bg-white/10"
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[70px] text-center font-semibold text-cream-100">
                          {item.stock} <span className="text-[11px] font-normal text-cream-400">{item.unit}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjust(item, 5)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-emerald-300 hover:bg-emerald-500/15"
                          aria-label={`Restock ${item.name} by 5`}
                          title="Add 5"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-cream-400">{item.lowStockThreshold}</td>
                    <td className="px-4 py-3.5">
                      {item.isLowStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-tomato-400/35 bg-tomato-600/15 px-2.5 py-0.5 text-[11px] font-bold text-tomato-300">
                          <AlertTriangle className="h-3 w-3" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Healthy
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-full p-2 text-cream-300 hover:bg-white/10 hover:text-ember-400"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="rounded-full p-2 text-cream-500 hover:bg-tomato-600/20 hover:text-tomato-400"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSaveItem}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-cream-50">
                {editingItem ? 'Edit Ingredient' : 'Add Ingredient'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-cream-400 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cream-300">Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cream-300">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-charcoal-900 px-3 py-2.5 text-sm text-cream-100"
                >
                  <option value="base">Pizza Base</option>
                  <option value="sauce">Sauce</option>
                  <option value="cheese">Cheese</option>
                  <option value="vegetable">Vegetable</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cream-300">Unit</label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cream-300">Current Stock</label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cream-300">
                  Low-Stock Threshold
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lowStockThreshold: Number(e.target.value) }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100"
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-ember w-full py-3">
              {saving ? 'Saving...' : editingItem ? 'Update Ingredient' : 'Add Ingredient'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminInventoryPage;
