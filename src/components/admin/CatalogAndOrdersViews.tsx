import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Edit3, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { useMall } from '../../context/MallContext';
import { IMG_MENS } from '../../data/demoData';
import { Category, Order, OrderItem, PaymentMethodType, Product } from '../../types/mall';
import { formatINR } from '../../utils/exportReports';

export function ProductsManagementView() {
  const { products, categories, saveProduct, deleteProduct, showToast } = useMall();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.includes(q)
    );
  }, [products, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name || !editing.categoryId) return;
    const orig = Number(editing.originalPrice) || 0;
    const disc = Number(editing.discountPrice) || orig;
    const pct = orig > 0 ? Math.max(0, Math.round(((orig - disc) / orig) * 100)) : 0;
    const qty = Number(editing.quantity) || 0;
    const cat = categories.find((c) => c.id === editing.categoryId);

    const prod: Product = {
      id: editing.id || `prod-${Date.now()}`,
      name: editing.name,
      images: editing.images?.length ? editing.images : [cat?.bannerImage || IMG_MENS],
      categoryId: editing.categoryId,
      subcategory: editing.subcategory || cat?.subcategories[0] || 'General',
      description: editing.description || '',
      originalPrice: orig,
      discountPrice: disc,
      discountPercent: pct,
      quantity: qty,
      inStock: qty > 0,
      brand: editing.brand || 'SMART MALL',
      size: editing.size || 'Standard',
      color: editing.color || 'Default',
      rating: editing.rating || 4.7,
      reviewCount: editing.reviewCount || 0,
      barcode: editing.barcode || String(890100000000 + Math.floor(Math.random() * 999999)),
      dateAdded: editing.dateAdded || new Date().toISOString().slice(0, 10),
      totalUnitsSold: editing.totalUnitsSold || 0,
      todaySalesQty: editing.todaySalesQty || 0,
      monthlySalesQty: editing.monthlySalesQty || 0,
      isDemoData: false,
    };
    await saveProduct(prod);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products or barcodes..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
        <button
          onClick={() =>
            setEditing({
              categoryId: categories[0]?.id || 'mens-fashion',
              originalPrice: 1999,
              discountPrice: 1499,
              quantity: 20,
              images: [categories[0]?.bannerImage || IMG_MENS],
            })
          }
          className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 space-y-4"
        >
          <h3 className="text-base font-bold">
            {editing.id ? `Edit Product: ${editing.name}` : 'Create New Product'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="Product Name"
              value={editing.name || ''}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={editing.categoryId || ''}
              onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Subcategory"
              value={editing.subcategory || ''}
              onChange={(e) => setEditing({ ...editing, subcategory: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              placeholder="Brand"
              value={editing.brand || ''}
              onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Original Price (INR)"
              value={editing.originalPrice ?? ''}
              onChange={(e) => setEditing({ ...editing, originalPrice: Number(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Discount Price (INR)"
              value={editing.discountPrice ?? ''}
              onChange={(e) => setEditing({ ...editing, discountPrice: Number(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Stock Quantity"
              value={editing.quantity ?? ''}
              onChange={(e) => setEditing({ ...editing, quantity: Number(e.target.value) })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              placeholder="Size / Weight"
              value={editing.size || ''}
              onChange={(e) => setEditing({ ...editing, size: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              placeholder="Color"
              value={editing.color || ''}
              onChange={(e) => setEditing({ ...editing, color: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="Barcode / EAN"
              value={editing.barcode || ''}
              onChange={(e) => setEditing({ ...editing, barcode: e.target.value })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
            />
            <input
              placeholder="Image Path or Upload URL"
              value={editing.images?.[0] || ''}
              onChange={(e) => setEditing({ ...editing, images: [e.target.value] })}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Product description"
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg"
            >
              Save Product
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                showToast('Cancelled');
              }}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3 text-left">Product</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-right">Price</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3 text-right">Sold</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {p.brand} · {p.barcode}
                  </p>
                </td>
                <td className="p-3 text-slate-600 dark:text-slate-300">{p.subcategory}</td>
                <td className="p-3 text-right tabular-nums">
                  <span className="font-semibold">{formatINR(p.discountPrice)}</span>
                </td>
                <td className="p-3 text-right tabular-nums">
                  <span
                    className={
                      p.quantity <= 5 ? 'text-orange-600 font-bold' : 'text-emerald-700 font-semibold'
                    }
                  >
                    {p.quantity}
                  </span>
                </td>
                <td className="p-3 text-right tabular-nums">{p.totalUnitsSold}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => setEditing(p)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-blue-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 rounded text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CategoriesManagementView() {
  const { categories, saveCategory, deleteCategory } = useMall();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subList, setSubList] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cat: Category = {
      id: slug,
      name: name.trim(),
      slug,
      description: description.trim() || `${name.trim()} collection`,
      bannerImage: IMG_MENS,
      subcategories: subList
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sortOrder: categories.length + 1,
      active: true,
    };
    await saveCategory(cat);
    setName('');
    setDescription('');
    setSubList('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
      >
        <h3 className="text-base font-bold">Add / Update Department</h3>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category Name"
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
        <input
          value={subList}
          onChange={(e) => setSubList(e.target.value)}
          placeholder="Subcategories (comma-separated)"
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Department description"
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
        <button type="submit" className="w-full py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg">
          Save Department
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
          >
            <div>
              <h4 className="font-bold text-sm">{c.name}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{c.subcategories.join(' · ')}</p>
            </div>
            <button
              onClick={() => deleteCategory(c.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InventoryManagementView() {
  const { products, updateProductStock } = useMall();
  const [filter, setFilter] = useState<'all' | 'low' | 'best'>('all');

  const list = useMemo(() => {
    if (filter === 'low') return products.filter((p) => p.quantity <= 5);
    if (filter === 'best') return [...products].sort((a, b) => b.totalUnitsSold - a.totalUnitsSold);
    return products;
  }, [products, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: `All SKUs (${products.length})` },
            { id: 'low', label: `Low Stock (${products.filter((p) => p.quantity <= 5).length})` },
            { id: 'best', label: 'Best Sellers' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id as typeof filter)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg ${
                filter === t.id
                  ? 'bg-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3 text-left">SKU / Product</th>
              <th className="p-3 text-left">Barcode</th>
              <th className="p-3 text-right">Today Sold</th>
              <th className="p-3 text-right">Monthly Sold</th>
              <th className="p-3 text-right">Current Stock</th>
              <th className="p-3 text-right">Quick Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3 font-mono text-slate-500">{p.barcode}</td>
                <td className="p-3 text-right tabular-nums">{p.todaySalesQty}</td>
                <td className="p-3 text-right tabular-nums">{p.monthlySalesQty}</td>
                <td className="p-3 text-right tabular-nums font-bold">
                  <span className={p.quantity <= 5 ? 'text-orange-600' : 'text-emerald-700'}>
                    {p.quantity}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => updateProductStock(p.id, p.quantity - 1)}
                      className="px-2 py-1 border rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => updateProductStock(p.id, p.quantity + 10)}
                      className="px-2 py-1 bg-blue-700 text-white rounded hover:bg-blue-800"
                    >
                      +10
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OrdersAndCustomersView({ mode }: { mode: 'orders' | 'customers' }) {
  const { orders, invoices, updateOrderStatus, setActiveInvoice, dataScopeFilter } = useMall();

  const scopedOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (dataScopeFilter === 'live' && o.isDemoData) return false;
        if (dataScopeFilter === 'demo' && !o.isDemoData) return false;
        return true;
      }),
    [orders, dataScopeFilter]
  );

  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; phone: string; orders: number; spent: number }
    >();
    scopedOrders.forEach((o) => {
      const key = o.customerEmail || o.userId;
      const cur = map.get(key) || {
        name: o.customerName,
        email: o.customerEmail,
        phone: o.customerPhone,
        orders: 0,
        spent: 0,
      };
      cur.orders += 1;
      cur.spent += o.totalAmount;
      map.set(key, cur);
    });
    return Array.from(map.values());
  }, [scopedOrders]);

  if (mode === 'customers') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3 text-left">Customer</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Phone</th>
              <th className="p-3 text-right">Orders</th>
              <th className="p-3 text-right">Total Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {customers.map((c, i) => (
              <tr key={i}>
                <td className="p-3 font-semibold">{c.name}</td>
                <td className="p-3 text-slate-500">{c.email}</td>
                <td className="p-3 font-mono">{c.phone}</td>
                <td className="p-3 text-right tabular-nums">{c.orders}</td>
                <td className="p-3 text-right font-bold tabular-nums">{formatINR(c.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="p-3 text-left">Order #</th>
            <th className="p-3 text-left">Customer</th>
            <th className="p-3 text-left">Channel</th>
            <th className="p-3 text-left">Payment</th>
            <th className="p-3 text-right">Total</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-right">Receipt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {scopedOrders.map((ord) => {
            const inv = invoices.find((i) => i.id === ord.invoiceId);
            return (
              <tr key={ord.id}>
                <td className="p-3 font-mono font-semibold">{ord.orderNumber}</td>
                <td className="p-3">{ord.customerName}</td>
                <td className="p-3">{ord.isPosOrder ? 'In-Store POS' : 'Online'}</td>
                <td className="p-3">
                  {ord.paymentMethod} ({ord.paymentStatus})
                </td>
                <td className="p-3 text-right font-bold tabular-nums">
                  {formatINR(ord.totalAmount)}
                </td>
                <td className="p-3">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) =>
                      updateOrderStatus(ord.id, e.target.value as Order['orderStatus'])
                    }
                    className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map(
                      (st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                </td>
                <td className="p-3 text-right">
                  {inv && (
                    <button
                      onClick={() => setActiveInvoice(inv)}
                      className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                    >
                      Invoice
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function BillingPosView() {
  const { products, mallConfig, paymentConfig, placeOrder, invoices, setActiveInvoice } = useMall();
  const [queryText, setQueryText] = useState('');
  const [posItems, setPosItems] = useState<OrderItem[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('+91 98000 00000');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('PhonePe');
  const [discountPct, setDiscountPct] = useState(0);

  const matching = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          p.inStock &&
          p.quantity > 0 &&
          (!q || p.name.toLowerCase().includes(q) || p.barcode.includes(q))
      )
      .slice(0, 8);
  }, [products, queryText]);

  const addPosProduct = (p: Product) => {
    setPosItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === p.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          categoryId: p.categoryId,
          price: p.discountPrice,
          originalPrice: p.originalPrice,
          quantity: 1,
          barcode: p.barcode,
        },
      ];
    });
  };

  const subtotal = posItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const taxable = Math.max(0, subtotal - discountAmount);
  const gst = Math.round((taxable * mallConfig.gstRatePercent) / 100);
  const total = taxable + gst;

  const handleCheckoutPos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posItems.length === 0) return;
    await placeOrder({
      customerName,
      customerPhone,
      customerEmail: 'pos@smartshoppingmall.in',
      deliveryType: 'in_store_pickup',
      shippingAddress: 'Mall POS Counter',
      paymentMethod,
      transactionId: `POS-${paymentMethod.toUpperCase().replace(/\s+/g, '')}-${Date.now()}`,
      paymentVerified: true,
      customItems: posItems,
      isPosOrder: true,
      discountOverride: discountAmount,
      couponOverride: discountPct > 0 ? `POS-${discountPct}%` : '',
    });
    setPosItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold">POS Catalog & Barcode Lookup</h3>
          <input
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Scan barcode or type product name..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {matching.map((p) => (
              <button
                key={p.id}
                onClick={() => addPosProduct(p)}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-600 text-left flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{p.name}</p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {p.barcode} · Stock: {p.quantity}
                  </p>
                </div>
                <span className="text-xs font-bold text-blue-700 tabular-nums shrink-0">
                  {formatINR(p.discountPrice)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleCheckoutPos}
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <h3 className="text-base font-bold">POS Bill & GST Receipt</h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Mobile Number"
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto text-xs">
            {posItems.length === 0 ? (
              <p className="py-4 text-slate-500">Click products on the left to build a bill.</p>
            ) : (
              posItems.map((item) => (
                <div key={item.productId} className="py-2 flex justify-between items-center">
                  <span className="truncate max-w-[180px]">
                    {item.name} ×{item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="PhonePe">PhonePe UPI</option>
                <option value="UPI">UPI QR</option>
                <option value="Cash at Store">Cash at Store</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Credit Card">Credit Card</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">POS Discount %</label>
              <input
                type="number"
                min={0}
                max={50}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {(paymentMethod === 'PhonePe' || paymentMethod === 'UPI') && total > 0 && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="p-1.5 bg-white rounded">
                <QRCodeSVG
                  value={`upi://pay?pa=${paymentConfig.merchantUpiId}&pn=${encodeURIComponent(paymentConfig.merchantName)}&am=${total}&cu=INR`}
                  size={64}
                />
              </div>
              <div className="text-[11px]">
                <p className="font-semibold">Dynamic Counter UPI QR</p>
                <p className="font-mono text-slate-500">{paymentConfig.merchantUpiId}</p>
                <p className="font-bold text-blue-700 tabular-nums">{formatINR(total)}</p>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <div className="flex justify-between">
              <span>Taxable</span>
              <span className="tabular-nums">{formatINR(taxable)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST ({mallConfig.gstRatePercent}%)</span>
              <span className="tabular-nums">{formatINR(gst)}</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-1">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={posItems.length === 0}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Generate Bill & GST Invoice</span>
          </button>
        </form>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-bold">Recent Issued Invoices</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {invoices.slice(0, 8).map((inv) => (
            <button
              key={inv.id}
              onClick={() => setActiveInvoice(inv)}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-600 text-left text-xs"
            >
              <p className="font-mono font-bold text-blue-700">{inv.invoiceNumber}</p>
              <p className="font-medium mt-0.5 truncate">{inv.customerName}</p>
              <p className="text-slate-500 tabular-nums mt-1">
                {formatINR(inv.totalAmount)} · {inv.paymentMethod}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PaymentsAndUpiView({ mode }: { mode: 'payments' | 'phonepe_qr' }) {
  const { payments, paymentConfig, updatePaymentConfig, serverIntegrations } = useMall();
  const [form, setForm] = useState(paymentConfig);

  if (mode === 'payments') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3 text-left">Payment ID</th>
              <th className="p-3 text-left">Order</th>
              <th className="p-3 text-left">Method</th>
              <th className="p-3 text-left">Provider Ref</th>
              <th className="p-3 text-left">Verification</th>
              <th className="p-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-mono">{p.id}</td>
                <td className="p-3 font-mono">{p.orderId}</td>
                <td className="p-3">{p.method}</td>
                <td className="p-3 font-mono text-slate-500">{p.providerRef}</td>
                <td className="p-3">
                  <span
                    className={
                      p.status === 'verified'
                        ? 'text-emerald-700 font-semibold'
                        : 'text-amber-600 font-semibold'
                    }
                  >
                    {p.status} {p.verifiedByServer ? '(Server Verified)' : '(Pending)'}
                  </span>
                </td>
                <td className="p-3 text-right font-bold tabular-nums">{formatINR(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updatePaymentConfig(form);
        }}
        className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold">PhonePe & Merchant UPI QR Configuration</h3>
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
          Server PhonePe Secret Status:{' '}
          <span className="font-semibold">
            {serverIntegrations.phonepeConfigured
              ? `Configured (${serverIntegrations.phonepeEnv})`
              : 'Not Configured in server .env (Running Sandbox Test Verification)'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Merchant Display Name</label>
            <input
              value={form.merchantName}
              onChange={(e) => setForm({ ...form, merchantName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Merchant UPI ID (VPA)</label>
            <input
              value={form.merchantUpiId}
              onChange={(e) => setForm({ ...form, merchantUpiId: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">PhonePe Merchant ID</label>
            <input
              value={form.phonepeMerchantId}
              onChange={(e) => setForm({ ...form, phonepeMerchantId: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Environment</label>
            <select
              value={form.phonepeEnv}
              onChange={(e) =>
                setForm({ ...form, phonepeEnv: e.target.value as 'sandbox' | 'production' })
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="sandbox">Sandbox</option>
              <option value="production">Production</option>
            </select>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          Note: PhonePe Salt Key (`PHONEPE_SALT_KEY`) must only be set in server environment secrets, never stored in browser-accessible config.
        </p>
        <button type="submit" className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg">
          Save UPI Configuration
        </button>
      </form>

      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center text-center space-y-3">
        <h4 className="text-sm font-bold">Standing Merchant Counter QR</h4>
        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <QRCodeSVG
            value={`upi://pay?pa=${form.merchantUpiId}&pn=${encodeURIComponent(form.merchantName)}&cu=INR`}
            size={180}
          />
        </div>
        <p className="text-xs font-mono text-slate-600 dark:text-slate-300">{form.merchantUpiId}</p>
      </div>
    </div>
  );
}
