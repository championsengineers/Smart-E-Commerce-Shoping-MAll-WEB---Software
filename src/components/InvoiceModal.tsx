import { QRCodeSVG } from 'qrcode.react';
import { Download, Mail, Printer, Share2, X } from 'lucide-react';
import { useMall } from '../context/MallContext';
import { downloadInvoicePDF, formatINR } from '../utils/exportReports';

export function InvoiceModal() {
  const { activeInvoice, setActiveInvoice, mallConfig, showToast } = useMall();

  if (!activeInvoice) return null;

  const handleSendEmail = async () => {
    try {
      const res = await fetch('/api/notifications/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'email',
          recipient: activeInvoice.customerPhone,
          subject: `Invoice ${activeInvoice.invoiceNumber} — ${mallConfig.brandName}`,
          message: `Thank you ${activeInvoice.customerName}. Total: ${formatINR(activeInvoice.totalAmount)}`,
        }),
      });
      const data = await res.json();
      showToast(
        data.dispatched
          ? 'Invoice sent to customer email'
          : 'Receipt prepared (configure NOTIFICATION_WEBHOOK_URL for live email delivery)'
      );
    } catch {
      showToast('Failed to contact email relay');
    }
  };

  const handleShare = async () => {
    const text = `${mallConfig.brandName} · Invoice ${activeInvoice.invoiceNumber} · Total: ${formatINR(activeInvoice.totalAmount)} · Verification: ${activeInvoice.verificationCode}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      showToast('Invoice summary copied to clipboard');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="no-print px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Tax Invoice & Payment Receipt
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadInvoicePDF(activeInvoice, mallConfig)}
              className="px-3 py-1.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleSendEmail}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </button>
            <button
              onClick={handleShare}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <button
              onClick={() => setActiveInvoice(null)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 space-y-6 text-sm text-slate-800 dark:text-slate-200">
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <h3 className="text-xl font-bold text-blue-700 dark:text-blue-400">
                {mallConfig.brandName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                {mallConfig.address}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tel: {mallConfig.phone} · GSTIN: <span className="font-mono">{mallConfig.gstin}</span>
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Tax Invoice</p>
              <p className="text-base font-bold font-mono text-slate-900 dark:text-white">
                {activeInvoice.invoiceNumber}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(activeInvoice.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-slate-500">Billed To</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {activeInvoice.customerName}
              </p>
              <p className="text-slate-600 dark:text-slate-400">{activeInvoice.customerPhone}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Payment Details</p>
              <p className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                {activeInvoice.paymentMethod} · {activeInvoice.paymentStatus.toUpperCase()}
              </p>
              <p className="font-mono text-slate-600 dark:text-slate-400">
                Txn: {activeInvoice.transactionId}
              </p>
            </div>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 text-left font-semibold">Item</th>
                <th className="py-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Price</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeInvoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                    {item.name}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatINR(item.price)}</td>
                  <td className="py-2.5 text-right tabular-nums font-semibold">
                    {formatINR(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-wrap items-end justify-between gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg border border-slate-200">
                <QRCodeSVG
                  value={`INVOICE:${activeInvoice.invoiceNumber}|TOTAL:${activeInvoice.totalAmount}|VER:${activeInvoice.verificationCode}`}
                  size={72}
                />
              </div>
              <div className="text-xs text-slate-500">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Invoice Verification QR
                </p>
                <p className="font-mono mt-0.5">{activeInvoice.verificationCode}</p>
                {activeInvoice.isDemoData && (
                  <p className="text-amber-600 mt-1">Sandbox Demo Receipt</p>
                )}
              </div>
            </div>

            <div className="w-60 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Taxable Value</span>
                <span className="tabular-nums">{formatINR(activeInvoice.taxableAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CGST ({mallConfig.gstRatePercent / 2}%)</span>
                <span className="tabular-nums">{formatINR(activeInvoice.cgstAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SGST ({mallConfig.gstRatePercent / 2}%)</span>
                <span className="tabular-nums">{formatINR(activeInvoice.sgstAmount)}</span>
              </div>
              {activeInvoice.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(activeInvoice.discountAmount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-slate-900 dark:text-white">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(activeInvoice.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
