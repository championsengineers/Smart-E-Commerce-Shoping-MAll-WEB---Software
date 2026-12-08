import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Invoice, MallConfig, Order } from '../types/mall';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function downloadInvoicePDF(invoice: Invoice, mall: MallConfig): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(29, 78, 216);
  doc.text(mall.brandName, 44, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(mall.address, 44, y);
  y += 14;
  doc.text(`Tel: ${mall.phone}  |  Email: ${mall.email}  |  GSTIN: ${mall.gstin}`, 44, y);
  y += 22;

  doc.setDrawColor(226, 232, 240);
  doc.line(44, y, 550, y);
  y += 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`TAX INVOICE: ${invoice.invoiceNumber}`, 44, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Date: ${new Date(invoice.createdAt).toLocaleString('en-IN')}`, 350, y);
  y += 18;

  doc.text(`Customer: ${invoice.customerName}`, 44, y);
  doc.text(`Phone: ${invoice.customerPhone || 'N/A'}`, 350, y);
  y += 16;
  doc.text(`Payment Method: ${invoice.paymentMethod} (${invoice.paymentStatus.toUpperCase()})`, 44, y);
  doc.text(`Txn ID: ${invoice.transactionId || 'N/A'}`, 350, y);
  y += 22;

  doc.setFillColor(241, 245, 249);
  doc.rect(44, y - 12, 506, 20, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Item Description', 52, y);
  doc.text('Qty', 340, y, { align: 'right' });
  doc.text('Unit Price', 430, y, { align: 'right' });
  doc.text('Total', 540, y, { align: 'right' });
  y += 18;

  doc.setFont('helvetica', 'normal');
  invoice.items.forEach((item) => {
    doc.text(item.name.slice(0, 48), 52, y);
    doc.text(String(item.quantity), 340, y, { align: 'right' });
    doc.text(`INR ${item.price.toFixed(0)}`, 430, y, { align: 'right' });
    doc.text(`INR ${(item.price * item.quantity).toFixed(0)}`, 540, y, { align: 'right' });
    y += 18;
  });

  y += 10;
  doc.line(320, y, 550, y);
  y += 18;

  doc.text('Taxable Amount:', 350, y);
  doc.text(`INR ${invoice.taxableAmount.toFixed(0)}`, 540, y, { align: 'right' });
  y += 15;
  doc.text(`CGST (${(mall.gstRatePercent / 2).toFixed(1)}%):`, 350, y);
  doc.text(`INR ${invoice.cgstAmount.toFixed(0)}`, 540, y, { align: 'right' });
  y += 15;
  doc.text(`SGST (${(mall.gstRatePercent / 2).toFixed(1)}%):`, 350, y);
  doc.text(`INR ${invoice.sgstAmount.toFixed(0)}`, 540, y, { align: 'right' });
  y += 15;
  if (invoice.discountAmount > 0) {
    doc.text('Discount:', 350, y);
    doc.text(`- INR ${invoice.discountAmount.toFixed(0)}`, 540, y, { align: 'right' });
    y += 15;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Grand Total:', 350, y + 4);
  doc.text(`INR ${invoice.totalAmount.toFixed(0)}`, 540, y + 4, { align: 'right' });
  y += 32;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Verification Code: ${invoice.verificationCode}`, 44, y);
  doc.text('Thank you for shopping at SMART SHOPPING MALL.', 44, y + 14);

  doc.save(`${invoice.invoiceNumber}.pdf`);
}

export function exportSalesExcel(orders: Order[], label: string): void {
  const rows = orders.map((o) => ({
    OrderNumber: o.orderNumber,
    Date: new Date(o.createdAt).toLocaleString('en-IN'),
    Customer: o.customerName,
    Email: o.customerEmail,
    DeliveryType: o.deliveryType,
    PaymentMethod: o.paymentMethod,
    PaymentStatus: o.paymentStatus,
    OrderStatus: o.orderStatus,
    SubtotalINR: o.subtotal,
    DiscountINR: o.discountAmount,
    GSTINR: o.gstAmount,
    TotalINR: o.totalAmount,
    RecordType: o.isDemoData ? 'Demo Sample' : 'Live Transaction',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
  XLSX.writeFile(wb, `smart-mall-sales-${label}.xlsx`);
}

export function exportSalesPDF(orders: Order[], mall: MallConfig, label: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`${mall.brandName} — Sales Report (${label})`, 40, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const validOrders = orders.filter((o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'returned');
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  doc.text(
    `Generated: ${new Date().toLocaleString('en-IN')} | Transactions: ${orders.length} | Net Revenue: INR ${totalRevenue.toFixed(0)}`,
    40,
    y
  );
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.text('Order #', 40, y);
  doc.text('Date', 135, y);
  doc.text('Customer', 225, y);
  doc.text('Method', 345, y);
  doc.text('Status', 425, y);
  doc.text('Total', 540, y, { align: 'right' });
  y += 14;
  doc.line(40, y - 6, 550, y - 6);

  doc.setFont('helvetica', 'normal');
  orders.slice(0, 32).forEach((o) => {
    doc.text(o.orderNumber, 40, y);
    doc.text(new Date(o.createdAt).toLocaleDateString('en-IN'), 135, y);
    doc.text(o.customerName.slice(0, 20), 225, y);
    doc.text(o.paymentMethod.slice(0, 14), 345, y);
    doc.text(o.orderStatus, 425, y);
    doc.text(`INR ${o.totalAmount.toFixed(0)}`, 540, y, { align: 'right' });
    y += 16;
  });

  doc.save(`smart-mall-sales-${label}.pdf`);
}
