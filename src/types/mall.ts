export type StaffRole =
  | 'super_admin'
  | 'store_manager'
  | 'sales_manager'
  | 'billing_staff'
  | 'inventory_manager'
  | 'security_staff'
  | 'parking_staff'
  | 'customer_support';

export type ActiveUserRole = 'guest' | 'customer' | StaffRole;

export interface MallConfig {
  brandName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  gstRatePercent: number;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  announcementText: string;
  heroTitle: string;
  heroSubtitle: string;
  openingHours: string;
  updatedAt?: string;
}

export interface BirthdayConfig {
  enabled: boolean;
  discountPercent: number;
  couponCode: string;
  validityDays: number;
  minPurchase: number;
  greetingTitle: string;
  greetingMessage: string;
  updatedAt?: string;
}

export interface PaymentGatewayConfig {
  merchantName: string;
  merchantUpiId: string;
  phonepeMerchantId: string;
  phonepeEnv: 'sandbox' | 'production';
  upiEnabled: boolean;
  cardEnabled: boolean;
  codEnabled: boolean;
  cashAtStoreEnabled: boolean;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  subcategories: string[];
  sortOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  images: string[];
  categoryId: string;
  subcategory: string;
  description: string;
  originalPrice: number;
  discountPrice: number;
  discountPercent: number;
  quantity: number;
  inStock: boolean;
  brand: string;
  size: string;
  color: string;
  rating: number;
  reviewCount: number;
  barcode: string;
  dateAdded: string;
  totalUnitsSold: number;
  todaySalesQty: number;
  monthlySalesQty: number;
  isDemoData: boolean;
  updatedAt?: string;
}

export interface UserAddress {
  id: string;
  label: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  phone: string;
  isDefault: boolean;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  role: 'customer';
  birthdayCouponUsedYear?: number;
  loyaltyPoints: number;
  createdAt: string;
  updatedAt?: string;
}

export interface StaffMember {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  department: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  categoryId: string;
  price: number;
  originalPrice: number;
  quantity: number;
  image?: string;
  barcode?: string;
}

export type PaymentMethodType =
  | 'PhonePe'
  | 'UPI'
  | 'Google Pay'
  | 'Paytm'
  | 'Debit Card'
  | 'Credit Card'
  | 'Cash on Delivery'
  | 'Cash at Store';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryType: 'home_delivery' | 'in_store_pickup';
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  transactionId: string;
  invoiceId: string;
  isPosOrder: boolean;
  isDemoData: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalGst: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  transactionId: string;
  paymentStatus: string;
  verificationCode: string;
  isPos: boolean;
  isDemoData: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  method: string;
  providerRef: string;
  status: 'initiated' | 'verified' | 'failed' | 'refunded';
  verifiedByServer: boolean;
  isDemoData: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  offerType:
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'festival'
    | 'clearance'
    | 'bogo'
    | 'flat'
    | 'flash'
    | 'first_order'
    | 'loyalty';
  couponCode: string;
  discountPercent: number;
  maxDiscount: number;
  minPurchase: number;
  categoryId: string;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  active: boolean;
  createdAt: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  feedbackType:
    | 'product'
    | 'shopping'
    | 'staff'
    | 'cleanliness'
    | 'parking'
    | 'billing'
    | 'complaint';
  productId?: string;
  productName?: string;
  rating: number;
  comment: string;
  reviewImageUrl?: string;
  status: 'open' | 'reviewed' | 'resolved';
  adminReply?: string;
  isDemoData: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CctvCamera {
  id: string;
  cameraCode: string;
  name: string;
  section: string;
  location: string;
  status: 'online' | 'offline' | 'unconfigured';
  streamProtocol: 'hls' | 'webrtc' | 'rtsp_gateway' | 'unconfigured';
  streamEndpoint: string;
  recordingAvailable: boolean;
  lastCheckedAt: string;
  updatedAt?: string;
}

export interface SecurityLog {
  id: string;
  cameraId: string;
  cameraName: string;
  location: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  incidentTitle: string;
  description: string;
  reportedByUid: string;
  reportedByName: string;
  status: 'open' | 'investigating' | 'resolved';
  incidentTime: string;
  createdAt: string;
}

export interface ParkingSlot {
  id: string;
  slotCode: string;
  zone: string;
  vehicleType: 'two_wheeler' | 'four_wheeler';
  status: 'available' | 'occupied' | 'reserved';
  sensorId: string;
  currentTicketId?: string;
  updatedAt?: string;
}

export interface ParkingRecord {
  id: string;
  ticketCode: string;
  slotId: string;
  slotCode: string;
  vehicleNumber: string;
  vehicleType: 'two_wheeler' | 'four_wheeler';
  entryTime: string;
  exitTime?: string;
  feeAmount: number;
  paymentStatus: 'pending' | 'paid';
  status: 'parked' | 'exited';
  recordedByUid: string;
  isDemoData: boolean;
  createdAt: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  notes: string;
  recordedByUid: string;
  isDemoData: boolean;
  createdAt: string;
}

export interface StaffLog {
  id: string;
  staffUid: string;
  staffEmail: string;
  role: string;
  action: string;
  module: string;
  details: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  targetUserId?: string;
  targetRole?: string;
  type:
    | 'order'
    | 'payment'
    | 'stock'
    | 'customer'
    | 'feedback'
    | 'birthday'
    | 'discount'
    | 'parking'
    | 'cctv';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DemoAccountPreset {
  id: string;
  label: string;
  role: ActiveUserRole;
  name: string;
  email: string;
  dob?: string;
  description: string;
}

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  shift: string;
  monthlySalary: number;
  joinedDate: string;
  status: 'active' | 'on_leave' | 'inactive';
  createdAt: string;
}

export interface LoginAuditRecord {
  id: string;
  userUid: string;
  email: string;
  fullName: string;
  role: string;
  authProvider: string;
  loginStatus: 'success' | 'failed';
  userAgent: string;
  loggedInAt: string;
}

export type SupabaseConnectionStatus = 'checking' | 'connected' | 'schema_missing' | 'unconfigured' | 'error';

