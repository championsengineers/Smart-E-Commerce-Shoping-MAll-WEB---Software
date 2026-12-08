import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AppNotification,
  BirthdayConfig,
  Category,
  CctvCamera,
  EmployeeRecord,
  Expense,
  Feedback,
  Invoice,
  LoginAuditRecord,
  MallConfig,
  Offer,
  Order,
  ParkingRecord,
  ParkingSlot,
  PaymentGatewayConfig,
  PaymentRecord,
  Product,
  SecurityLog,
  StaffLog,
  StaffMember,
  SupabaseConnectionStatus,
} from '../types/mall';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;

export function getSupabaseProjectHost(): string {
  if (!supabaseUrl) return 'Not configured';
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return supabaseUrl;
  }
}

export async function checkSupabaseConnection(): Promise<{
  status: SupabaseConnectionStatus;
  message: string;
}> {
  if (!supabase) {
    return {
      status: 'unconfigured',
      message: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in environment.',
    };
  }
  try {
    const { error } = await supabase.from('products').select('id').limit(1);
    if (!error) {
      return {
        status: 'connected',
        message: `Connected to Supabase (${getSupabaseProjectHost()})`,
      };
    }
    const msg = error.message || '';
    if (
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      msg.toLowerCase().includes('does not exist') ||
      msg.toLowerCase().includes('schema cache')
    ) {
      return {
        status: 'schema_missing',
        message:
          'Connected to Supabase project, but tables have not been created yet. Run supabase/schema.sql in your Supabase SQL Editor.',
      };
    }
    return { status: 'error', message: msg };
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'Network error reaching Supabase',
    };
  }
}

// --- Row Mappers (Supabase snake_case <-> App camelCase) ---

export function toProductRow(p: Product) {
  return {
    id: p.id,
    name: p.name,
    images: p.images,
    category_id: p.categoryId,
    subcategory: p.subcategory,
    description: p.description,
    original_price: p.originalPrice,
    discount_price: p.discountPrice,
    discount_percent: p.discountPercent,
    quantity: p.quantity,
    in_stock: p.inStock,
    brand: p.brand,
    size: p.size,
    color: p.color,
    rating: p.rating,
    review_count: p.reviewCount,
    barcode: p.barcode,
    date_added: p.dateAdded,
    total_units_sold: p.totalUnitsSold,
    today_sales_qty: p.todaySalesQty,
    monthly_sales_qty: p.monthlySalesQty,
    is_demo_data: p.isDemoData,
    updated_at: p.updatedAt || new Date().toISOString(),
  };
}

export function fromProductRow(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    name: String(r.name || ''),
    images: Array.isArray(r.images) ? (r.images as string[]) : [],
    categoryId: String(r.category_id || ''),
    subcategory: String(r.subcategory || ''),
    description: String(r.description || ''),
    originalPrice: Number(r.original_price || 0),
    discountPrice: Number(r.discount_price || 0),
    discountPercent: Number(r.discount_percent || 0),
    quantity: Number(r.quantity || 0),
    inStock: Boolean(r.in_stock),
    brand: String(r.brand || ''),
    size: String(r.size || ''),
    color: String(r.color || ''),
    rating: Number(r.rating || 4.5),
    reviewCount: Number(r.review_count || 0),
    barcode: String(r.barcode || ''),
    dateAdded: String(r.date_added || ''),
    totalUnitsSold: Number(r.total_units_sold || 0),
    todaySalesQty: Number(r.today_sales_qty || 0),
    monthlySalesQty: Number(r.monthly_sales_qty || 0),
    isDemoData: Boolean(r.is_demo_data),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toCategoryRow(c: Category) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    banner_image: c.bannerImage,
    subcategories: c.subcategories,
    sort_order: c.sortOrder,
    active: c.active,
    updated_at: new Date().toISOString(),
  };
}

export function fromCategoryRow(r: Record<string, unknown>): Category {
  return {
    id: String(r.id),
    name: String(r.name || ''),
    slug: String(r.slug || ''),
    description: String(r.description || ''),
    bannerImage: String(r.banner_image || ''),
    subcategories: Array.isArray(r.subcategories) ? (r.subcategories as string[]) : [],
    sortOrder: Number(r.sort_order || 0),
    active: Boolean(r.active),
  };
}

export function toOrderRow(o: Order) {
  return {
    id: o.id,
    order_number: o.orderNumber,
    user_id: o.userId,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    customer_email: o.customerEmail,
    delivery_type: o.deliveryType,
    shipping_address: o.shippingAddress,
    items: o.items,
    subtotal: o.subtotal,
    discount_amount: o.discountAmount,
    coupon_code: o.couponCode,
    gst_amount: o.gstAmount,
    delivery_charge: o.deliveryCharge,
    total_amount: o.totalAmount,
    payment_method: o.paymentMethod,
    payment_status: o.paymentStatus,
    order_status: o.orderStatus,
    transaction_id: o.transactionId,
    invoice_id: o.invoiceId,
    is_pos_order: o.isPosOrder,
    is_demo_data: o.isDemoData,
    created_at: o.createdAt,
    updated_at: o.updatedAt || o.createdAt,
  };
}

export function fromOrderRow(r: Record<string, unknown>): Order {
  return {
    id: String(r.id),
    orderNumber: String(r.order_number || ''),
    userId: String(r.user_id || ''),
    customerName: String(r.customer_name || ''),
    customerPhone: String(r.customer_phone || ''),
    customerEmail: String(r.customer_email || ''),
    deliveryType: (r.delivery_type as Order['deliveryType']) || 'home_delivery',
    shippingAddress: String(r.shipping_address || ''),
    items: Array.isArray(r.items) ? (r.items as Order['items']) : [],
    subtotal: Number(r.subtotal || 0),
    discountAmount: Number(r.discount_amount || 0),
    couponCode: String(r.coupon_code || ''),
    gstAmount: Number(r.gst_amount || 0),
    deliveryCharge: Number(r.delivery_charge || 0),
    totalAmount: Number(r.total_amount || 0),
    paymentMethod: r.payment_method as Order['paymentMethod'],
    paymentStatus: (r.payment_status as Order['paymentStatus']) || 'pending',
    orderStatus: (r.order_status as Order['orderStatus']) || 'pending',
    transactionId: String(r.transaction_id || ''),
    invoiceId: String(r.invoice_id || ''),
    isPosOrder: Boolean(r.is_pos_order),
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toInvoiceRow(i: Invoice) {
  return {
    id: i.id,
    invoice_number: i.invoiceNumber,
    order_id: i.orderId,
    user_id: i.userId,
    customer_name: i.customerName,
    customer_phone: i.customerPhone,
    items: i.items,
    taxable_amount: i.taxableAmount,
    cgst_amount: i.cgstAmount,
    sgst_amount: i.sgstAmount,
    total_gst: i.totalGst,
    discount_amount: i.discountAmount,
    total_amount: i.totalAmount,
    payment_method: i.paymentMethod,
    transaction_id: i.transactionId,
    payment_status: i.paymentStatus,
    verification_code: i.verificationCode,
    is_pos: i.isPos,
    is_demo_data: i.isDemoData,
    created_at: i.createdAt,
  };
}

export function fromInvoiceRow(r: Record<string, unknown>): Invoice {
  return {
    id: String(r.id),
    invoiceNumber: String(r.invoice_number || ''),
    orderId: String(r.order_id || ''),
    userId: String(r.user_id || ''),
    customerName: String(r.customer_name || ''),
    customerPhone: String(r.customer_phone || ''),
    items: Array.isArray(r.items) ? (r.items as Invoice['items']) : [],
    taxableAmount: Number(r.taxable_amount || 0),
    cgstAmount: Number(r.cgst_amount || 0),
    sgstAmount: Number(r.sgst_amount || 0),
    totalGst: Number(r.total_gst || 0),
    discountAmount: Number(r.discount_amount || 0),
    totalAmount: Number(r.total_amount || 0),
    paymentMethod: String(r.payment_method || ''),
    transactionId: String(r.transaction_id || ''),
    paymentStatus: String(r.payment_status || ''),
    verificationCode: String(r.verification_code || ''),
    isPos: Boolean(r.is_pos),
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toPaymentRow(p: PaymentRecord) {
  return {
    id: p.id,
    order_id: p.orderId,
    user_id: p.userId,
    amount: p.amount,
    method: p.method,
    provider_ref: p.providerRef,
    status: p.status,
    verified_by_server: p.verifiedByServer,
    is_demo_data: p.isDemoData,
    created_at: p.createdAt,
    updated_at: p.updatedAt || p.createdAt,
  };
}

export function fromPaymentRow(r: Record<string, unknown>): PaymentRecord {
  return {
    id: String(r.id),
    orderId: String(r.order_id || ''),
    userId: String(r.user_id || ''),
    amount: Number(r.amount || 0),
    method: String(r.method || ''),
    providerRef: String(r.provider_ref || ''),
    status: (r.status as PaymentRecord['status']) || 'initiated',
    verifiedByServer: Boolean(r.verified_by_server),
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toOfferRow(o: Offer) {
  return {
    id: o.id,
    title: o.title,
    description: o.description,
    offer_type: o.offerType,
    coupon_code: o.couponCode,
    discount_percent: o.discountPercent,
    max_discount: o.maxDiscount,
    min_purchase: o.minPurchase,
    category_id: o.categoryId,
    usage_limit: o.usageLimit,
    used_count: o.usedCount,
    start_date: o.startDate,
    end_date: o.endDate,
    active: o.active,
    created_at: o.createdAt,
  };
}

export function fromOfferRow(r: Record<string, unknown>): Offer {
  return {
    id: String(r.id),
    title: String(r.title || ''),
    description: String(r.description || ''),
    offerType: (r.offer_type as Offer['offerType']) || 'flat',
    couponCode: String(r.coupon_code || ''),
    discountPercent: Number(r.discount_percent || 0),
    maxDiscount: Number(r.max_discount || 0),
    minPurchase: Number(r.min_purchase || 0),
    categoryId: String(r.category_id || 'all'),
    usageLimit: Number(r.usage_limit || 100),
    usedCount: Number(r.used_count || 0),
    startDate: String(r.start_date || ''),
    endDate: String(r.end_date || ''),
    active: Boolean(r.active),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toFeedbackRow(f: Feedback) {
  return {
    id: f.id,
    user_id: f.userId,
    user_name: f.userName,
    feedback_type: f.feedbackType,
    product_id: f.productId || null,
    product_name: f.productName || null,
    rating: f.rating,
    comment: f.comment,
    review_image_url: f.reviewImageUrl || null,
    status: f.status,
    admin_reply: f.adminReply || null,
    is_demo_data: f.isDemoData,
    created_at: f.createdAt,
    updated_at: f.updatedAt || f.createdAt,
  };
}

export function fromFeedbackRow(r: Record<string, unknown>): Feedback {
  return {
    id: String(r.id),
    userId: String(r.user_id || ''),
    userName: String(r.user_name || ''),
    feedbackType: (r.feedback_type as Feedback['feedbackType']) || 'shopping',
    productId: r.product_id ? String(r.product_id) : undefined,
    productName: r.product_name ? String(r.product_name) : undefined,
    rating: Number(r.rating || 5),
    comment: String(r.comment || ''),
    reviewImageUrl: r.review_image_url ? String(r.review_image_url) : undefined,
    status: (r.status as Feedback['status']) || 'open',
    adminReply: r.admin_reply ? String(r.admin_reply) : undefined,
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toCctvRow(c: CctvCamera) {
  return {
    id: c.id,
    camera_code: c.cameraCode,
    name: c.name,
    section: c.section,
    location: c.location,
    status: c.status,
    stream_protocol: c.streamProtocol,
    stream_endpoint: c.streamEndpoint,
    recording_available: c.recordingAvailable,
    last_checked_at: c.lastCheckedAt,
    updated_at: c.updatedAt || new Date().toISOString(),
  };
}

export function fromCctvRow(r: Record<string, unknown>): CctvCamera {
  return {
    id: String(r.id),
    cameraCode: String(r.camera_code || ''),
    name: String(r.name || ''),
    section: String(r.section || ''),
    location: String(r.location || ''),
    status: (r.status as CctvCamera['status']) || 'unconfigured',
    streamProtocol: (r.stream_protocol as CctvCamera['streamProtocol']) || 'unconfigured',
    streamEndpoint: String(r.stream_endpoint || ''),
    recordingAvailable: Boolean(r.recording_available),
    lastCheckedAt: String(r.last_checked_at || new Date().toISOString()),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toSecurityLogRow(l: SecurityLog) {
  return {
    id: l.id,
    camera_id: l.cameraId,
    camera_name: l.cameraName,
    location: l.location,
    severity: l.severity,
    incident_title: l.incidentTitle,
    description: l.description,
    reported_by_uid: l.reportedByUid,
    reported_by_name: l.reportedByName,
    status: l.status,
    incident_time: l.incidentTime,
    created_at: l.createdAt,
  };
}

export function fromSecurityLogRow(r: Record<string, unknown>): SecurityLog {
  return {
    id: String(r.id),
    cameraId: String(r.camera_id || ''),
    cameraName: String(r.camera_name || ''),
    location: String(r.location || ''),
    severity: (r.severity as SecurityLog['severity']) || 'low',
    incidentTitle: String(r.incident_title || ''),
    description: String(r.description || ''),
    reportedByUid: String(r.reported_by_uid || ''),
    reportedByName: String(r.reported_by_name || ''),
    status: (r.status as SecurityLog['status']) || 'open',
    incidentTime: String(r.incident_time || new Date().toISOString()),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toParkingSlotRow(s: ParkingSlot) {
  return {
    id: s.id,
    slot_code: s.slotCode,
    zone: s.zone,
    vehicle_type: s.vehicleType,
    status: s.status,
    sensor_id: s.sensorId,
    current_ticket_id: s.currentTicketId || '',
    updated_at: s.updatedAt || new Date().toISOString(),
  };
}

export function fromParkingSlotRow(r: Record<string, unknown>): ParkingSlot {
  return {
    id: String(r.id),
    slotCode: String(r.slot_code || ''),
    zone: String(r.zone || ''),
    vehicleType: (r.vehicle_type as ParkingSlot['vehicleType']) || 'four_wheeler',
    status: (r.status as ParkingSlot['status']) || 'available',
    sensorId: String(r.sensor_id || ''),
    currentTicketId: r.current_ticket_id ? String(r.current_ticket_id) : undefined,
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toParkingRecordRow(p: ParkingRecord) {
  return {
    id: p.id,
    ticket_code: p.ticketCode,
    slot_id: p.slotId,
    slot_code: p.slotCode,
    vehicle_number: p.vehicleNumber,
    vehicle_type: p.vehicleType,
    entry_time: p.entryTime,
    exit_time: p.exitTime || null,
    fee_amount: p.feeAmount,
    payment_status: p.paymentStatus,
    status: p.status,
    recorded_by_uid: p.recordedByUid,
    is_demo_data: p.isDemoData,
    created_at: p.createdAt,
  };
}

export function fromParkingRecordRow(r: Record<string, unknown>): ParkingRecord {
  return {
    id: String(r.id),
    ticketCode: String(r.ticket_code || ''),
    slotId: String(r.slot_id || ''),
    slotCode: String(r.slot_code || ''),
    vehicleNumber: String(r.vehicle_number || ''),
    vehicleType: (r.vehicle_type as ParkingRecord['vehicleType']) || 'four_wheeler',
    entryTime: String(r.entry_time || new Date().toISOString()),
    exitTime: r.exit_time ? String(r.exit_time) : undefined,
    feeAmount: Number(r.fee_amount || 0),
    paymentStatus: (r.payment_status as ParkingRecord['paymentStatus']) || 'pending',
    status: (r.status as ParkingRecord['status']) || 'parked',
    recordedByUid: String(r.recorded_by_uid || ''),
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toStaffRow(s: StaffMember) {
  return {
    id: s.id,
    uid: s.uid || s.id,
    name: s.name,
    email: s.email,
    phone: s.phone,
    role: s.role,
    department: s.department,
    active: s.active,
    created_at: s.createdAt,
    updated_at: s.updatedAt || new Date().toISOString(),
  };
}

export function fromStaffRow(r: Record<string, unknown>): StaffMember {
  return {
    id: String(r.id),
    uid: r.uid ? String(r.uid) : undefined,
    name: String(r.name || ''),
    email: String(r.email || ''),
    phone: String(r.phone || ''),
    role: r.role as StaffMember['role'],
    department: String(r.department || ''),
    active: Boolean(r.active),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toEmployeeRow(e: EmployeeRecord) {
  return {
    id: e.id,
    employee_code: e.employeeCode,
    full_name: e.fullName,
    email: e.email,
    phone: e.phone,
    designation: e.designation,
    department: e.department,
    shift: e.shift,
    monthly_salary: e.monthlySalary,
    joined_date: e.joinedDate,
    status: e.status,
    created_at: e.createdAt,
    updated_at: new Date().toISOString(),
  };
}

export function fromEmployeeRow(r: Record<string, unknown>): EmployeeRecord {
  return {
    id: String(r.id),
    employeeCode: String(r.employee_code || ''),
    fullName: String(r.full_name || ''),
    email: String(r.email || ''),
    phone: String(r.phone || ''),
    designation: String(r.designation || ''),
    department: String(r.department || ''),
    shift: String(r.shift || ''),
    monthlySalary: Number(r.monthly_salary || 0),
    joinedDate: String(r.joined_date || ''),
    status: (r.status as EmployeeRecord['status']) || 'active',
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toExpenseRow(e: Expense) {
  return {
    id: e.id,
    title: e.title,
    category: e.category,
    amount: e.amount,
    expense_date: e.expenseDate,
    notes: e.notes,
    recorded_by_uid: e.recordedByUid,
    is_demo_data: e.isDemoData,
    created_at: e.createdAt,
  };
}

export function fromExpenseRow(r: Record<string, unknown>): Expense {
  return {
    id: String(r.id),
    title: String(r.title || ''),
    category: String(r.category || ''),
    amount: Number(r.amount || 0),
    expenseDate: String(r.expense_date || ''),
    notes: String(r.notes || ''),
    recordedByUid: String(r.recorded_by_uid || ''),
    isDemoData: Boolean(r.is_demo_data),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toStaffLogRow(l: StaffLog) {
  return {
    id: l.id,
    staff_uid: l.staffUid,
    staff_email: l.staffEmail,
    role: l.role,
    action: l.action,
    module: l.module,
    details: l.details,
    created_at: l.createdAt,
  };
}

export function fromStaffLogRow(r: Record<string, unknown>): StaffLog {
  return {
    id: String(r.id),
    staffUid: String(r.staff_uid || ''),
    staffEmail: String(r.staff_email || ''),
    role: String(r.role || ''),
    action: String(r.action || ''),
    module: String(r.module || ''),
    details: String(r.details || ''),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export function toLoginAuditRow(rec: LoginAuditRecord) {
  return {
    id: rec.id,
    user_uid: rec.userUid,
    email: rec.email,
    full_name: rec.fullName,
    role: rec.role,
    auth_provider: rec.authProvider,
    login_status: rec.loginStatus,
    user_agent: rec.userAgent,
    logged_in_at: rec.loggedInAt,
  };
}

export function fromLoginAuditRow(r: Record<string, unknown>): LoginAuditRecord {
  return {
    id: String(r.id),
    userUid: String(r.user_uid || ''),
    email: String(r.email || ''),
    fullName: String(r.full_name || ''),
    role: String(r.role || ''),
    authProvider: String(r.auth_provider || ''),
    loginStatus: (r.login_status as LoginAuditRecord['loginStatus']) || 'success',
    userAgent: String(r.user_agent || ''),
    loggedInAt: String(r.logged_in_at || new Date().toISOString()),
  };
}

export function toNotificationRow(n: AppNotification) {
  return {
    id: n.id,
    target_user_id: n.targetUserId || null,
    target_role: n.targetRole || null,
    type: n.type,
    title: n.title,
    message: n.message,
    read: n.read,
    created_at: n.createdAt,
  };
}

export function fromNotificationRow(r: Record<string, unknown>): AppNotification {
  return {
    id: String(r.id),
    targetUserId: r.target_user_id ? String(r.target_user_id) : undefined,
    targetRole: r.target_role ? String(r.target_role) : undefined,
    type: r.type as AppNotification['type'],
    title: String(r.title || ''),
    message: String(r.message || ''),
    read: Boolean(r.read),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

export async function syncAllMallDataToSupabase(data: {
  mallConfig: MallConfig;
  birthdayConfig: BirthdayConfig;
  paymentConfig: PaymentGatewayConfig;
  categories: Category[];
  products: Product[];
  orders: Order[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  offers: Offer[];
  feedbacks: Feedback[];
  cctvCameras: CctvCamera[];
  securityLogs: SecurityLog[];
  parkingSlots: ParkingSlot[];
  parkingRecords: ParkingRecord[];
  staffList: StaffMember[];
  employees: EmployeeRecord[];
  expenses: Expense[];
  staffLogs: StaffLog[];
  loginRecords: LoginAuditRecord[];
  notifications: AppNotification[];
}) {
  if (!supabase) throw new Error('Supabase client is not configured');

  const steps: { table: string; error?: string }[] = [];

  const runUpsert = async (table: string, rows: Record<string, unknown>[]) => {
    if (rows.length === 0) return;
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (error) steps.push({ table, error: error.message });
  };

  await runUpsert('mall_settings', [
    { id: 'mall_config', payload: data.mallConfig, updated_at: new Date().toISOString() },
    { id: 'birthday_config', payload: data.birthdayConfig, updated_at: new Date().toISOString() },
    { id: 'payment_gateway_config', payload: data.paymentConfig, updated_at: new Date().toISOString() },
  ]);
  await runUpsert('categories', data.categories.map(toCategoryRow));
  await runUpsert('products', data.products.map(toProductRow));
  await runUpsert('orders', data.orders.map(toOrderRow));
  await runUpsert('invoices', data.invoices.map(toInvoiceRow));
  await runUpsert('payments', data.payments.map(toPaymentRow));
  await runUpsert('offers', data.offers.map(toOfferRow));
  await runUpsert('feedback', data.feedbacks.map(toFeedbackRow));
  await runUpsert('cctv_cameras', data.cctvCameras.map(toCctvRow));
  await runUpsert('security_logs', data.securityLogs.map(toSecurityLogRow));
  await runUpsert('parking_slots', data.parkingSlots.map(toParkingSlotRow));
  await runUpsert('parking_records', data.parkingRecords.map(toParkingRecordRow));
  await runUpsert('staff', data.staffList.map(toStaffRow));
  await runUpsert('employees', data.employees.map(toEmployeeRow));
  await runUpsert('expenses', data.expenses.map(toExpenseRow));
  await runUpsert('staff_logs', data.staffLogs.map(toStaffLogRow));
  await runUpsert('admin_login_records', data.loginRecords.map(toLoginAuditRow));
  await runUpsert('notifications', data.notifications.map(toNotificationRow));

  if (steps.length > 0) {
    throw new Error(steps.map((s) => `${s.table}: ${s.error}`).join(' | '));
  }
}
