import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet, Plus } from 'lucide-react';
import { useMall } from '../../context/MallContext';
import { Order } from '../../types/mall';
import {
  exportSalesExcel,
  exportSalesPDF,
  formatINR,
} from '../../utils/exportReports';

const CHART_COLORS = ['#1D4ED8', '#7E22CE', '#EA580C', '#059669', '#0284C7', '#D97706'];

export function computeSalesMetrics(orders: Order[]) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const monthPrefix = now.toISOString().slice(0, 7);

  const activeOrders = orders.filter(
    (o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'returned'
  );
  const todayOrders = activeOrders.filter((o) => o.createdAt.slice(0, 10) === todayStr);
  const monthOrders = activeOrders.filter((o) => o.createdAt.slice(0, 7) === monthPrefix);

  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);
  const todayItemsSold = todayOrders.reduce(
    (s, o) => s + o.items.reduce((q, i) => q + i.quantity, 0),
    0
  );
  const monthlyRevenue = monthOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalRevenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);

  const pendingCount = orders.filter((o) => o.orderStatus === 'pending').length;
  const cancelledCount = orders.filter((o) => o.orderStatus === 'cancelled').length;
  const returnedCount = orders.filter((o) => o.orderStatus === 'returned').length;
  const uniqueCustomers = new Set(orders.map((o) => o.customerEmail || o.userId)).size;

  return {
    todayOrdersCount: todayOrders.length,
    todayRevenue,
    todayItemsSold,
    monthlyOrdersCount: monthOrders.length,
    monthlyRevenue,
    totalRevenue,
    totalOrdersCount: activeOrders.length,
    pendingCount,
    cancelledCount,
    returnedCount,
    uniqueCustomers,
  };
}

export function SalesAnalyticsView({
  mode,
}: {
  mode: 'overview' | 'today_sales' | 'monthly_sales' | 'annual_reports' | 'analytics';
}) {
  const { orders, products, categories, expenses, mallConfig, dataScopeFilter } = useMall();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const scopedOrders = useMemo(() => {
    return orders.filter((o) => {
      if (dataScopeFilter === 'live' && o.isDemoData) return false;
      if (dataScopeFilter === 'demo' && !o.isDemoData) return false;
      const d = o.createdAt.slice(0, 10);
      if (startDate && d < startDate) return false;
      if (endDate && d > endDate) return false;
      return true;
    });
  }, [orders, dataScopeFilter, startDate, endDate]);

  const scopedExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (dataScopeFilter === 'live' && e.isDemoData) return false;
      if (dataScopeFilter === 'demo' && !e.isDemoData) return false;
      return true;
    });
  }, [expenses, dataScopeFilter]);

  const metrics = useMemo(() => computeSalesMetrics(scopedOrders), [scopedOrders]);
  const totalExpenses = useMemo(
    () => scopedExpenses.reduce((s, e) => s + e.amount, 0),
    [scopedExpenses]
  );
  const netProfit = metrics.totalRevenue - totalExpenses;

  const activeOrders = useMemo(
    () => scopedOrders.filter((o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'returned'),
    [scopedOrders]
  );

  // 1. Today's hourly sales chart from real recorded transactions
  const todayChartData = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const buckets = new Map<string, number>();
    for (let h = 8; h <= 22; h += 2) {
      buckets.set(`${String(h).padStart(2, '0')}:00`, 0);
    }
    activeOrders
      .filter((o) => o.createdAt.slice(0, 10) === todayStr)
      .forEach((o) => {
        const hr = new Date(o.createdAt).getHours();
        const slot = Math.min(22, Math.max(8, Math.floor(hr / 2) * 2));
        const key = `${String(slot).padStart(2, '0')}:00`;
        buckets.set(key, (buckets.get(key) || 0) + o.totalAmount);
      });
    return Array.from(buckets.entries()).map(([time, revenue]) => ({ time, revenue }));
  }, [activeOrders]);

  // 2. Weekly sales chart (Last 7 days from actual transactions)
  const weeklyChartData = useMemo(() => {
    const days: { date: string; label: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const dayOrders = activeOrders.filter((o) => o.createdAt.slice(0, 10) === iso);
      days.push({
        date: iso,
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: dayOrders.length,
      });
    }
    return days;
  }, [activeOrders]);

  // 3. Monthly sales chart (Current month by week/day group)
  const monthlyChartData = useMemo(() => {
    const now = new Date();
    const monthPrefix = now.toISOString().slice(0, 7);
    const weeks = [
      { label: 'Days 1-7', revenue: 0 },
      { label: 'Days 8-14', revenue: 0 },
      { label: 'Days 15-21', revenue: 0 },
      { label: 'Days 22-31', revenue: 0 },
    ];
    activeOrders
      .filter((o) => o.createdAt.slice(0, 7) === monthPrefix)
      .forEach((o) => {
        const day = Number(o.createdAt.slice(8, 10));
        const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
        weeks[idx].revenue += o.totalAmount;
      });
    return weeks;
  }, [activeOrders]);

  // 4. Yearly sales chart (12 months of current year)
  const yearlyChartData = useMemo(() => {
    const year = new Date().getFullYear();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, idx) => {
      const prefix = `${year}-${String(idx + 1).padStart(2, '0')}`;
      const rev = activeOrders
        .filter((o) => o.createdAt.slice(0, 7) === prefix)
        .reduce((s, o) => s + o.totalAmount, 0);
      return { month: m, revenue: rev };
    });
  }, [activeOrders]);

  // 5. Category-wise sales chart
  const categorySalesData = useMemo(() => {
    const map = new Map<string, number>();
    activeOrders.forEach((o) => {
      o.items.forEach((item) => {
        map.set(item.categoryId, (map.get(item.categoryId) || 0) + item.price * item.quantity);
      });
    });
    return categories.map((c) => ({
      name: c.name,
      revenue: map.get(c.id) || 0,
    }));
  }, [activeOrders, categories]);

  // 6. Payment-method-wise sales chart
  const paymentMethodData = useMemo(() => {
    const map = new Map<string, number>();
    activeOrders.forEach((o) => {
      map.set(o.paymentMethod, (map.get(o.paymentMethod) || 0) + o.totalAmount);
    });
    return Array.from(map.entries()).map(([method, revenue]) => ({ method, revenue }));
  }, [activeOrders]);

  const bestSelling = useMemo(
    () => [...products].sort((a, b) => b.totalUnitsSold - a.totalUnitsSold).slice(0, 4),
    [products]
  );
  const lowestSelling = useMemo(
    () => [...products].sort((a, b) => a.totalUnitsSold - b.totalUnitsSold).slice(0, 4),
    [products]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
            {mode.replace('_', ' ')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All metrics computed live from recorded transactions ({scopedOrders.length} orders in scope).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <button
            onClick={() => exportSalesPDF(scopedOrders, mallConfig, mode)}
            className="px-3 py-1.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          <button
            onClick={() => exportSalesExcel(scopedOrders, mode)}
            className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Revenue Today</p>
          <p className="text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums mt-1">
            {formatINR(metrics.todayRevenue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {metrics.todayOrdersCount} orders · {metrics.todayItemsSold} units sold
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Monthly Revenue</p>
          <p className="text-2xl font-bold text-purple-700 dark:text-purple-400 tabular-nums mt-1">
            {formatINR(metrics.monthlyRevenue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {metrics.monthlyOrdersCount} monthly orders
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Net Profit (Rev - Exp)</p>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
            {formatINR(netProfit)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            Expenses: {formatINR(totalExpenses)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Order Health & Customers</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {metrics.uniqueCustomers} Buyers
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            Pending: {metrics.pendingCount} · Cancelled: {metrics.cancelledCount} · Returned: {metrics.returnedCount}
          </p>
        </div>
      </div>

      {/* 6 Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">1. Today&apos;s Sales (Hourly)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={todayChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
                <Bar dataKey="revenue" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">2. Weekly Sales (Last 7 Days)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
                <Line type="monotone" dataKey="revenue" stroke="#7E22CE" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">3. Monthly Sales Breakdown</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
                <Bar dataKey="revenue" fill="#EA580C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">4. Yearly Revenue Trend</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yearlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
                <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">5. Category-Wise Sales</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySalesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
                <Bar dataKey="revenue" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">6. Payment-Method-Wise Sales</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  dataKey="revenue"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={(e) => e.method}
                >
                  {paymentMethodData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(Number(val) || 0)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Best Selling & Lowest Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-3">Best-Selling Products</h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {bestSelling.map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between items-center">
                <span className="font-medium">{p.name}</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {p.totalUnitsSold} sold
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-3">Lowest-Selling Products</h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {lowestSelling.map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between items-center">
                <span className="font-medium">{p.name}</span>
                <span className="font-mono font-bold text-amber-600 tabular-nums">
                  {p.totalUnitsSold} sold
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExpensesView() {
  const { expenses, addExpense, userProfile, orders, dataScopeFilter } = useMall();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const scopedExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        if (dataScopeFilter === 'live' && e.isDemoData) return false;
        if (dataScopeFilter === 'demo' && !e.isDemoData) return false;
        return true;
      }),
    [expenses, dataScopeFilter]
  );

  const revenue = useMemo(
    () =>
      orders
        .filter((o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'returned')
        .reduce((s, o) => s + o.totalAmount, 0),
    [orders]
  );
  const totalExp = scopedExpenses.reduce((s, e) => s + e.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    await addExpense({
      title: title.trim(),
      category,
      amount: Number(amount),
      expenseDate,
      notes,
      recordedByUid: userProfile?.uid || 'admin',
      isDemoData: false,
    });
    setTitle('');
    setAmount('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Recorded Revenue</p>
          <p className="text-2xl font-bold text-blue-700 tabular-nums mt-1">{formatINR(revenue)}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Total Expenses</p>
          <p className="text-2xl font-bold text-orange-600 tabular-nums mt-1">{formatINR(totalExp)}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Net Profit Margin</p>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {formatINR(revenue - totalExp)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <h3 className="text-base font-bold">Record Mall Expense</h3>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Expense title"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            <option>Utilities</option>
            <option>Logistics</option>
            <option>Facility</option>
            <option>Payroll</option>
            <option>Marketing</option>
          </select>
          <input
            required
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (INR)"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <button
            type="submit"
            className="w-full py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </form>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3 text-left">Expense</th>
                <th className="p-3 text-left">Category</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedExpenses.map((e) => (
                <tr key={e.id}>
                  <td className="p-3 font-medium">{e.title}</td>
                  <td className="p-3 text-slate-500">{e.category}</td>
                  <td className="p-3 font-mono">{e.expenseDate}</td>
                  <td className="p-3 text-right font-semibold tabular-nums">
                    {formatINR(e.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
