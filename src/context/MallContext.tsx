import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  checkSupabaseConnection,
  fromCategoryRow,
  fromCctvRow,
  fromEmployeeRow,
  fromExpenseRow,
  fromFeedbackRow,
  fromInvoiceRow,
  fromLoginAuditRow,
  fromNotificationRow,
  fromOfferRow,
  fromOrderRow,
  fromParkingRecordRow,
  fromParkingSlotRow,
  fromPaymentRow,
  fromProductRow,
  fromSecurityLogRow,
  fromStaffLogRow,
  fromStaffRow,
  supabase,
  syncAllMallDataToSupabase,
  toCategoryRow,
  toCctvRow,
  toEmployeeRow,
  toExpenseRow,
  toFeedbackRow,
  toInvoiceRow,
  toLoginAuditRow,
  toNotificationRow,
  toOfferRow,
  toOrderRow,
  toParkingRecordRow,
  toParkingSlotRow,
  toPaymentRow,
  toProductRow,
  toSecurityLogRow,
  toStaffLogRow,
  toStaffRow,
} from '../lib/supabase';
import {
  DEFAULT_BIRTHDAY_CONFIG,
  DEFAULT_MALL_CONFIG,
  DEFAULT_PAYMENT_CONFIG,
  DEMO_ACCOUNT_PRESETS,
  INITIAL_CATEGORIES,
  INITIAL_CCTV_CAMERAS,
  INITIAL_DEMO_CUSTOMER_PROFILE,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_FEEDBACK,
  INITIAL_INVOICES,
  INITIAL_LOGIN_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PARKING_RECORDS,
  INITIAL_PARKING_SLOTS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_SECURITY_LOGS,
  INITIAL_STAFF,
  INITIAL_STAFF_LOGS,
} from '../data/demoData';
import {
  ActiveUserRole,
  AppNotification,
  BirthdayConfig,
  CartItem,
  Category,
  CctvCamera,
  DemoAccountPreset,
  EmployeeRecord,
  Expense,
  Feedback,
  Invoice,
  LoginAuditRecord,
  MallConfig,
  Offer,
  Order,
  OrderItem,
  ParkingRecord,
  ParkingSlot,
  PaymentGatewayConfig,
  PaymentMethodType,
  PaymentRecord,
  Product,
  SecurityLog,
  StaffLog,
  StaffMember,
  StaffRole,
  SupabaseConnectionStatus,
  UserAddress,
  UserProfile,
} from '../types/mall';

export type AppView =
  | 'home'
  | 'category'
  | 'offers'
  | 'parking'
  | 'feedback'
  | 'account'
  | 'checkout'
  | 'admin';

interface MallContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedCategoryId: string;
  openCategoryPage: (categoryId: string) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  activeInvoice: Invoice | null;
  setActiveInvoice: (invoice: Invoice | null) => void;

  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  supabaseUser: SupabaseUser | null;
  userProfile: UserProfile | null;
  activeRole: ActiveUserRole;
  isStaffUser: boolean;
  isDemoMode: boolean;
  demoPreset: DemoAccountPreset | null;
  signInWithGoogle: () => Promise<void>;
  signInWithSupabase: (email: string, password: string) => Promise<void>;
  signUpWithSupabase: (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    dob: string;
  }) => Promise<void>;
  signOutAll: () => Promise<void>;
  switchDemoPreset: (presetId: string) => void;
  exitDemoMode: () => void;
  saveUserProfile: (updates: Partial<UserProfile>) => Promise<void>;

  mallConfig: MallConfig;
  updateMallConfig: (config: MallConfig) => Promise<void>;
  birthdayConfig: BirthdayConfig;
  updateBirthdayConfig: (config: BirthdayConfig) => Promise<void>;
  paymentConfig: PaymentGatewayConfig;
  updatePaymentConfig: (config: PaymentGatewayConfig) => Promise<void>;
  isBirthdayMonth: boolean;
  birthdayCouponEligible: boolean;

  categories: Category[];
  saveCategory: (cat: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  products: Product[];
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateProductStock: (id: string, quantity: number) => Promise<void>;

  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  appliedCoupon: string;
  setAppliedCoupon: (code: string) => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  savedAddresses: UserAddress[];
  addSavedAddress: (addr: Omit<UserAddress, 'id'>) => Promise<void>;

  orders: Order[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryType: 'home_delivery' | 'in_store_pickup';
    shippingAddress: string;
    paymentMethod: PaymentMethodType;
    transactionId: string;
    paymentVerified: boolean;
    customItems?: OrderItem[];
    isPosOrder?: boolean;
    discountOverride?: number;
    couponOverride?: string;
  }) => Promise<{ order: Order; invoice: Invoice }>;
  updateOrderStatus: (orderId: string, status: Order['orderStatus']) => Promise<void>;

  offers: Offer[];
  saveOffer: (offer: Offer) => Promise<void>;
  deleteOffer: (id: string) => Promise<void>;

  feedbacks: Feedback[];
  submitFeedback: (entry: Omit<Feedback, 'id' | 'userId' | 'status' | 'isDemoData' | 'createdAt'>) => Promise<void>;
  replyFeedback: (id: string, adminReply: string, status: Feedback['status']) => Promise<void>;

  cctvCameras: CctvCamera[];
  saveCctvCamera: (cam: CctvCamera) => Promise<void>;
  securityLogs: SecurityLog[];
  addSecurityLog: (log: Omit<SecurityLog, 'id' | 'createdAt'>) => Promise<void>;
  resolveSecurityLog: (id: string, status: SecurityLog['status']) => Promise<void>;

  parkingSlots: ParkingSlot[];
  parkingRecords: ParkingRecord[];
  checkInVehicle: (slotId: string, vehicleNumber: string) => Promise<ParkingRecord>;
  checkOutVehicle: (recordId: string) => Promise<ParkingRecord | null>;
  updateSlotStatus: (slotId: string, status: ParkingSlot['status']) => Promise<void>;

  staffList: StaffMember[];
  saveStaffMember: (member: StaffMember) => Promise<void>;
  employees: EmployeeRecord[];
  saveEmployee: (emp: EmployeeRecord) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  staffLogs: StaffLog[];
  loginRecords: LoginAuditRecord[];
  recordLoginAudit: (entry: Omit<LoginAuditRecord, 'id' | 'loggedInAt' | 'userAgent'>) => Promise<void>;

  expenses: Expense[];
  addExpense: (exp: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;

  notifications: AppNotification[];
  markNotificationRead: (id: string) => Promise<void>;

  dataScopeFilter: 'all' | 'live' | 'demo';
  setDataScopeFilter: (scope: 'all' | 'live' | 'demo') => void;
  seedDemoCatalogToFirestore: () => Promise<void>;
  supabaseStatus: SupabaseConnectionStatus;
  supabaseMessage: string;
  isSyncingSupabase: boolean;
  refreshSupabaseStatus: () => Promise<SupabaseConnectionStatus>;
  syncAllToSupabase: () => Promise<boolean>;
  serverIntegrations: {
    phonepeConfigured: boolean;
    phonepeEnv: string;
    cctvConfigured: boolean;
    parkingSensorsConfigured: boolean;
    notificationsConfigured: boolean;
    supabaseConfigured?: boolean;
  };
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MallContext = createContext<MallContextValue | null>(null);

const STAFF_ROLES: StaffRole[] = [
  'super_admin',
  'store_manager',
  'sales_manager',
  'billing_staff',
  'inventory_manager',
  'security_staff',
  'parking_staff',
  'customer_support',
];

export function MallProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('mens-fashion');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [liveUserProfile, setLiveUserProfile] = useState<UserProfile | null>(null);
  const [liveRole, setLiveRole] = useState<ActiveUserRole>('guest');
  const [demoPreset, setDemoPreset] = useState<DemoAccountPreset | null>(null);

  const [mallConfig, setMallConfig] = useState<MallConfig>(DEFAULT_MALL_CONFIG);
  const [birthdayConfig, setBirthdayConfig] = useState<BirthdayConfig>(DEFAULT_BIRTHDAY_CONFIG);
  const [paymentConfig, setPaymentConfig] = useState<PaymentGatewayConfig>(DEFAULT_PAYMENT_CONFIG);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(INITIAL_FEEDBACK);
  const [cctvCameras, setCctvCameras] = useState<CctvCamera[]>(INITIAL_CCTV_CAMERAS);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(INITIAL_SECURITY_LOGS);
  const [parkingSlots, setParkingSlots] = useState<ParkingSlot[]>(INITIAL_PARKING_SLOTS);
  const [parkingRecords, setParkingRecords] = useState<ParkingRecord[]>(INITIAL_PARKING_RECORDS);
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [employees, setEmployees] = useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [staffLogs, setStaffLogs] = useState<StaffLog[]>(INITIAL_STAFF_LOGS);
  const [loginRecords, setLoginRecords] = useState<LoginAuditRecord[]>(INITIAL_LOGIN_RECORDS);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [wishlistIds, setWishlistIds] = useState<string[]>(['prod-mf-01', 'prod-wf-01']);
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([
    {
      id: 'addr-1',
      label: 'Home',
      fullAddress: '402 Palm Residency, 100 Feet Road, Indiranagar',
      city: 'Bengaluru',
      postalCode: '560038',
      phone: '+91 98450 11223',
      isDefault: true,
    },
  ]);

  const [dataScopeFilter, setDataScopeFilter] = useState<'all' | 'live' | 'demo'>('all');
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseConnectionStatus>('checking');
  const [supabaseMessage, setSupabaseMessage] = useState('Checking Supabase connection...');
  const [isSyncingSupabase, setIsSyncingSupabase] = useState(false);
  const supabaseStatusRef = useRef<SupabaseConnectionStatus>('checking');

  const [serverIntegrations, setServerIntegrations] = useState({
    phonepeConfigured: false,
    phonepeEnv: 'sandbox',
    cctvConfigured: false,
    parkingSensorsConfigured: false,
    notificationsConfigured: false,
    supabaseConfigured: false,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.integrations) setServerIntegrations(data.integrations);
      })
      .catch(() => {});
  }, []);

  const writeToSupabase = useCallback(
    async (table: string, rows: Record<string, unknown> | Record<string, unknown>[]) => {
      if (!supabase || supabaseStatusRef.current !== 'connected') return;
      try {
        const payload = Array.isArray(rows) ? rows : [rows];
        if (payload.length === 0) return;
        const { error } = await supabase.from(table).upsert(payload, { onConflict: 'id' });
        if (error) {
          console.warn(`Supabase write notice (${table}):`, error.message);
        }
      } catch {
        // Non-blocking fallback when network or RLS prevents write
      }
    },
    []
  );

  const deleteFromSupabase = useCallback(async (table: string, id: string) => {
    if (!supabase || supabaseStatusRef.current !== 'connected') return;
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) {
        console.warn(`Supabase delete notice (${table}):`, error.message);
      }
    } catch {
      // Non-blocking fallback
    }
  }, []);

  const hydrateFromSupabase = useCallback(async () => {
    if (!supabase) return;
    try {
      const [
        settingsRes,
        catRes,
        prodRes,
        ordRes,
        invRes,
        payRes,
        offerRes,
        fbRes,
        cctvRes,
        secRes,
        slotRes,
        pkRes,
        staffRes,
        empRes,
        expRes,
        slogRes,
        loginRes,
        notifRes,
      ] = await Promise.all([
        supabase.from('mall_settings').select('*'),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('products').select('*'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(250),
        supabase.from('invoices').select('*').order('created_at', { ascending: false }).limit(250),
        supabase.from('payments').select('*').order('created_at', { ascending: false }).limit(250),
        supabase.from('offers').select('*').order('created_at', { ascending: false }),
        supabase.from('feedback').select('*').order('created_at', { ascending: false }),
        supabase.from('cctv_cameras').select('*'),
        supabase.from('security_logs').select('*').order('incident_time', { ascending: false }),
        supabase.from('parking_slots').select('*'),
        supabase.from('parking_records').select('*').order('entry_time', { ascending: false }),
        supabase.from('staff').select('*'),
        supabase.from('employees').select('*').order('employee_code', { ascending: true }),
        supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
        supabase.from('staff_logs').select('*').order('created_at', { ascending: false }).limit(150),
        supabase.from('admin_login_records').select('*').order('logged_in_at', { ascending: false }).limit(150),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(80),
      ]);

      if (settingsRes.data && settingsRes.data.length > 0) {
        for (const row of settingsRes.data) {
          if (row.id === 'mall_config' && row.payload) setMallConfig(row.payload as MallConfig);
          if (row.id === 'birthday_config' && row.payload) setBirthdayConfig(row.payload as BirthdayConfig);
          if (row.id === 'payment_gateway_config' && row.payload)
            setPaymentConfig(row.payload as PaymentGatewayConfig);
        }
      }
      if (catRes.data && catRes.data.length > 0) setCategories(catRes.data.map(fromCategoryRow));
      if (prodRes.data && prodRes.data.length > 0) setProducts(prodRes.data.map(fromProductRow));
      if (ordRes.data && ordRes.data.length > 0) setOrders(ordRes.data.map(fromOrderRow));
      if (invRes.data && invRes.data.length > 0) setInvoices(invRes.data.map(fromInvoiceRow));
      if (payRes.data && payRes.data.length > 0) setPayments(payRes.data.map(fromPaymentRow));
      if (offerRes.data && offerRes.data.length > 0) setOffers(offerRes.data.map(fromOfferRow));
      if (fbRes.data && fbRes.data.length > 0) setFeedbacks(fbRes.data.map(fromFeedbackRow));
      if (cctvRes.data && cctvRes.data.length > 0) setCctvCameras(cctvRes.data.map(fromCctvRow));
      if (secRes.data && secRes.data.length > 0) setSecurityLogs(secRes.data.map(fromSecurityLogRow));
      if (slotRes.data && slotRes.data.length > 0) setParkingSlots(slotRes.data.map(fromParkingSlotRow));
      if (pkRes.data && pkRes.data.length > 0) setParkingRecords(pkRes.data.map(fromParkingRecordRow));
      if (staffRes.data && staffRes.data.length > 0) setStaffList(staffRes.data.map(fromStaffRow));
      if (empRes.data && empRes.data.length > 0) setEmployees(empRes.data.map(fromEmployeeRow));
      if (expRes.data && expRes.data.length > 0) setExpenses(expRes.data.map(fromExpenseRow));
      if (slogRes.data && slogRes.data.length > 0) setStaffLogs(slogRes.data.map(fromStaffLogRow));
      if (loginRes.data && loginRes.data.length > 0) setLoginRecords(loginRes.data.map(fromLoginAuditRow));
      if (notifRes.data && notifRes.data.length > 0) setNotifications(notifRes.data.map(fromNotificationRow));
    } catch (err) {
      console.warn('Supabase hydration fallback:', err);
    }
  }, []);

  const refreshSupabaseStatus = useCallback(async (): Promise<SupabaseConnectionStatus> => {
    setSupabaseStatus('checking');
    const result = await checkSupabaseConnection();
    supabaseStatusRef.current = result.status;
    setSupabaseStatus(result.status);
    setSupabaseMessage(result.message);
    if (result.status === 'connected') {
      await hydrateFromSupabase();
    }
    return result.status;
  }, [hydrateFromSupabase]);

  useEffect(() => {
    refreshSupabaseStatus();
  }, [refreshSupabaseStatus]);

  const recordLoginAudit = useCallback(
    async (entry: Omit<LoginAuditRecord, 'id' | 'loggedInAt' | 'userAgent'>) => {
      const rec: LoginAuditRecord = {
        ...entry,
        id: `login-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'Web Client',
        loggedInAt: new Date().toISOString(),
      };
      setLoginRecords((prev) => [rec, ...prev]);
      await writeToSupabase('admin_login_records', toLoginAuditRow(rec));
    },
    [writeToSupabase]
  );

  // Load public catalog & mall configuration safely from Firestore when Supabase is not yet populated
  useEffect(() => {
    const loadPublicData = async () => {
      if (supabaseStatusRef.current === 'connected') return;
      try {
        const [mallSnap, bdaySnap, catSnap, prodSnap, offerSnap, fbSnap, slotSnap] =
          await Promise.all([
            getDoc(doc(db, 'settings', 'mall_config')),
            getDoc(doc(db, 'settings', 'birthday_config')),
            getDocs(query(collection(db, 'categories'), limit(20))),
            getDocs(query(collection(db, 'products'), limit(100))),
            getDocs(query(collection(db, 'offers'), limit(40))),
            getDocs(query(collection(db, 'feedback'), limit(60))),
            getDocs(query(collection(db, 'parking_slots'), limit(50))),
          ]);

        if (mallSnap.exists()) setMallConfig(mallSnap.data() as MallConfig);
        if (bdaySnap.exists()) setBirthdayConfig(bdaySnap.data() as BirthdayConfig);
        if (!catSnap.empty) {
          setCategories(catSnap.docs.map((d) => d.data() as Category).sort((a, b) => a.sortOrder - b.sortOrder));
        }
        if (!prodSnap.empty) {
          setProducts(prodSnap.docs.map((d) => d.data() as Product));
        }
        if (!offerSnap.empty) {
          setOffers(offerSnap.docs.map((d) => ({ ...(d.data() as Offer), id: d.id })));
        }
        if (!fbSnap.empty) {
          setFeedbacks(fbSnap.docs.map((d) => ({ ...(d.data() as Feedback), id: d.id })));
        }
        if (!slotSnap.empty) {
          setParkingSlots(slotSnap.docs.map((d) => ({ ...(d.data() as ParkingSlot), id: d.id })));
        }
      } catch {
        // Keep demo fallback cleanly when Firestore has not been seeded yet
      }
    };
    loadPublicData();
  }, []);

  // Resolve staff role from email or uid
  const resolveRoleForIdentity = useCallback(
    async (uid: string, email?: string | null, emailVerified?: boolean): Promise<ActiveUserRole> => {
      const normalizedEmail = (email || '').trim().toLowerCase();
      if (normalizedEmail === 'sagarsahuboss4567@gmail.com' && (emailVerified ?? true)) {
        return 'super_admin';
      }
      const localMatch = staffList.find(
        (s) => s.active && (s.email.toLowerCase() === normalizedEmail || s.uid === uid)
      );
      if (localMatch && STAFF_ROLES.includes(localMatch.role)) {
        return localMatch.role;
      }
      if (supabase && supabaseStatusRef.current === 'connected' && normalizedEmail) {
        const { data } = await supabase
          .from('staff')
          .select('role,active')
          .eq('email', normalizedEmail)
          .eq('active', true)
          .maybeSingle();
        if (data?.role && STAFF_ROLES.includes(data.role as StaffRole)) {
          return data.role as StaffRole;
        }
      }
      return 'customer';
    },
    [staffList]
  );

  // Supabase Auth Session Listener
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const applySupabaseSession = async (user: SupabaseUser | null) => {
      if (!active) return;
      setSupabaseUser(user);
      if (!user) return;
      const resolvedRole = await resolveRoleForIdentity(user.id, user.email, Boolean(user.email_confirmed_at));
      setLiveRole(resolvedRole);
      const meta = (user.user_metadata || {}) as Record<string, string>;
      setLiveUserProfile({
        uid: user.id,
        fullName: meta.full_name || user.email?.split('@')[0] || 'Mall Member',
        email: user.email || '',
        phone: meta.phone || '',
        dob: meta.dob || '',
        gender: meta.gender || '',
        address: meta.address || '',
        role: 'customer',
        loyaltyPoints: 150,
        createdAt: user.created_at || new Date().toISOString(),
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        applySupabaseSession(data.session.user);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      applySupabaseSession(session?.user || null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [resolveRoleForIdentity]);

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        if (!supabaseUser) {
          setLiveUserProfile(null);
          setLiveRole('guest');
        }
        setAuthReady(true);
        return;
      }

      try {
        let resolvedRole: ActiveUserRole = 'customer';
        if (user.email === 'sagarsahuboss4567@gmail.com' && user.emailVerified) {
          resolvedRole = 'super_admin';
        } else {
          const staffDoc = await getDoc(doc(db, 'staff', user.uid));
          if (staffDoc.exists() && staffDoc.data()?.active) {
            const r = staffDoc.data().role as StaffRole;
            if (STAFF_ROLES.includes(r)) resolvedRole = r;
          }
        }
        setLiveRole(resolvedRole);

        const userRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(userRef);
        if (profileSnap.exists()) {
          setLiveUserProfile(profileSnap.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: user.uid,
            fullName: user.displayName || user.email?.split('@')[0] || 'Mall Guest',
            email: user.email || '',
            phone: '',
            dob: '',
            gender: '',
            address: '',
            role: 'customer',
            loyaltyPoints: 100,
            createdAt: new Date().toISOString(),
          };
          await setDoc(userRef, newProfile);
          setLiveUserProfile(newProfile);
        }

        const isMgmt = resolvedRole !== 'customer';
        if (isMgmt) {
          const [ordSnap, invSnap, paySnap, expSnap, staffSnap, logSnap, notifSnap] =
            await Promise.all([
              getDocs(query(collection(db, 'orders'), limit(100))),
              getDocs(query(collection(db, 'invoices'), limit(100))),
              getDocs(query(collection(db, 'payments'), limit(100))),
              getDocs(query(collection(db, 'expenses'), limit(80))),
              getDocs(query(collection(db, 'staff'), limit(50))),
              getDocs(query(collection(db, 'staff_logs'), limit(100))),
              getDocs(query(collection(db, 'notifications'), limit(50))),
            ]);
          if (!ordSnap.empty && supabaseStatusRef.current !== 'connected') {
            const liveOrders = ordSnap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
            setOrders((prev) => {
              const demoOnly = prev.filter((o) => o.isDemoData && !liveOrders.some((lo) => lo.id === o.id));
              return [...liveOrders, ...demoOnly];
            });
          }
          if (!invSnap.empty && supabaseStatusRef.current !== 'connected') {
            const liveInvs = invSnap.docs.map((d) => ({ ...(d.data() as Invoice), id: d.id }));
            setInvoices((prev) => {
              const demoOnly = prev.filter((i) => i.isDemoData && !liveInvs.some((li) => li.id === i.id));
              return [...liveInvs, ...demoOnly];
            });
          }
          if (!paySnap.empty && supabaseStatusRef.current !== 'connected') {
            const livePays = paySnap.docs.map((d) => ({ ...(d.data() as PaymentRecord), id: d.id }));
            setPayments((prev) => {
              const demoOnly = prev.filter((p) => p.isDemoData && !livePays.some((lp) => lp.id === p.id));
              return [...livePays, ...demoOnly];
            });
          }
          if (!expSnap.empty && supabaseStatusRef.current !== 'connected') {
            const liveExps = expSnap.docs.map((d) => ({ ...(d.data() as Expense), id: d.id }));
            setExpenses((prev) => [...liveExps, ...prev.filter((e) => e.isDemoData)]);
          }
          if (!staffSnap.empty && supabaseStatusRef.current !== 'connected') {
            setStaffList(staffSnap.docs.map((d) => ({ ...(d.data() as StaffMember), id: d.id })));
          }
          if (!logSnap.empty && supabaseStatusRef.current !== 'connected') {
            setStaffLogs(logSnap.docs.map((d) => ({ ...(d.data() as StaffLog), id: d.id })));
          }
          if (!notifSnap.empty && supabaseStatusRef.current !== 'connected') {
            setNotifications(notifSnap.docs.map((d) => ({ ...(d.data() as AppNotification), id: d.id })));
          }
          if (
            (resolvedRole === 'super_admin' || resolvedRole === 'store_manager' || resolvedRole === 'security_staff') &&
            supabaseStatusRef.current !== 'connected'
          ) {
            const [camSnap, secSnap] = await Promise.all([
              getDocs(query(collection(db, 'cctv_cameras'), limit(30))),
              getDocs(query(collection(db, 'security_logs'), limit(60))),
            ]);
            if (!camSnap.empty) setCctvCameras(camSnap.docs.map((d) => ({ ...(d.data() as CctvCamera), id: d.id })));
            if (!secSnap.empty) setSecurityLogs(secSnap.docs.map((d) => ({ ...(d.data() as SecurityLog), id: d.id })));
          }
          if (
            (resolvedRole === 'super_admin' || resolvedRole === 'store_manager' || resolvedRole === 'parking_staff') &&
            supabaseStatusRef.current !== 'connected'
          ) {
            const pkSnap = await getDocs(query(collection(db, 'parking_records'), limit(60)));
            if (!pkSnap.empty) {
              setParkingRecords((prev) => [
                ...pkSnap.docs.map((d) => ({ ...(d.data() as ParkingRecord), id: d.id })),
                ...prev.filter((p) => p.isDemoData),
              ]);
            }
          }
        } else if (supabaseStatusRef.current !== 'connected') {
          const [ordSnap, invSnap, wishSnap, addrSnap] = await Promise.all([
            getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50))),
            getDocs(query(collection(db, 'invoices'), where('userId', '==', user.uid), limit(50))),
            getDocs(query(collection(db, 'users', user.uid, 'wishlist'), limit(50))),
            getDocs(query(collection(db, 'users', user.uid, 'addresses'), limit(20))),
          ]);
          if (!ordSnap.empty) {
            setOrders((prev) => [
              ...ordSnap.docs.map((d) => ({ ...(d.data() as Order), id: d.id })),
              ...prev.filter((o) => o.isDemoData),
            ]);
          }
          if (!invSnap.empty) {
            setInvoices((prev) => [
              ...invSnap.docs.map((d) => ({ ...(d.data() as Invoice), id: d.id })),
              ...prev.filter((i) => i.isDemoData),
            ]);
          }
          if (!wishSnap.empty) {
            setWishlistIds(wishSnap.docs.map((d) => d.id));
          }
          if (!addrSnap.empty) {
            setSavedAddresses(addrSnap.docs.map((d) => ({ ...(d.data() as UserAddress), id: d.id })));
          }
        }
      } catch (err) {
        console.error('Auth hydration notice:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [supabaseUser]);

  const isDemoMode = demoPreset !== null;
  const activeRole: ActiveUserRole = demoPreset ? demoPreset.role : liveRole;
  const isStaffUser = activeRole !== 'guest' && activeRole !== 'customer';
  const hasLiveAuth = Boolean(firebaseUser || supabaseUser);
  const activeAuthUid = firebaseUser?.uid || supabaseUser?.id || '';
  const activeAuthEmail = firebaseUser?.email || supabaseUser?.email || '';

  const userProfile: UserProfile | null = useMemo(() => {
    if (demoPreset) {
      return {
        ...INITIAL_DEMO_CUSTOMER_PROFILE,
        uid: demoPreset.id,
        fullName: demoPreset.name,
        email: demoPreset.email,
        dob: demoPreset.dob || INITIAL_DEMO_CUSTOMER_PROFILE.dob,
      };
    }
    return liveUserProfile;
  }, [demoPreset, liveUserProfile]);

  const isBirthdayMonth = useMemo(() => {
    if (!userProfile?.dob) return false;
    const parts = userProfile.dob.split('-');
    if (parts.length < 2) return false;
    const birthMonth = Number(parts[1]) - 1;
    return birthMonth === new Date().getMonth();
  }, [userProfile?.dob]);

  const birthdayCouponEligible = useMemo(() => {
    if (!birthdayConfig.enabled || !isBirthdayMonth) return false;
    const currentYear = new Date().getFullYear();
    return userProfile?.birthdayCouponUsedYear !== currentYear;
  }, [birthdayConfig.enabled, isBirthdayMonth, userProfile?.birthdayCouponUsedYear]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const openCategoryPage = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setCurrentView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const signInWithGoogle = async () => {
    try {
      setDemoPreset(null);
      const cred = await signInWithPopup(auth, googleProvider);
      const role = await resolveRoleForIdentity(cred.user.uid, cred.user.email, cred.user.emailVerified);
      await recordLoginAudit({
        userUid: cred.user.uid,
        email: cred.user.email || '',
        fullName: cred.user.displayName || 'Google User',
        role,
        authProvider: 'google_firebase',
        loginStatus: 'success',
      });
      showToast('Signed in with Google');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Google Sign-In cancelled');
    }
  };

  const signInWithSupabase = async (email: string, password: string) => {
    if (!supabase) {
      showToast('Supabase client is not configured');
      return;
    }
    setDemoPreset(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      await recordLoginAudit({
        userUid: '',
        email,
        fullName: email.split('@')[0],
        role: 'unknown',
        authProvider: 'supabase_email',
        loginStatus: 'failed',
      });
      throw error;
    }
    const role = await resolveRoleForIdentity(
      data.user.id,
      data.user.email,
      Boolean(data.user.email_confirmed_at)
    );
    await recordLoginAudit({
      userUid: data.user.id,
      email: data.user.email || email,
      fullName: (data.user.user_metadata?.full_name as string) || email.split('@')[0],
      role,
      authProvider: 'supabase_email',
      loginStatus: 'success',
    });
    if (role !== 'customer') {
      setCurrentView('admin');
    }
    showToast('Signed in with Supabase');
  };

  const signUpWithSupabase = async ({
    email,
    password,
    fullName,
    phone,
    dob,
  }: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    dob: string;
  }) => {
    if (!supabase) {
      showToast('Supabase client is not configured');
      return;
    }
    setDemoPreset(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone, dob },
      },
    });
    if (error) throw error;
    const role = await resolveRoleForIdentity(
      data.user?.id || '',
      email,
      Boolean(data.user?.email_confirmed_at)
    );
    await recordLoginAudit({
      userUid: data.user?.id || '',
      email,
      fullName,
      role,
      authProvider: 'supabase_signup',
      loginStatus: 'success',
    });
    showToast(
      data.session
        ? 'Account created & signed in via Supabase'
        : 'Account registered in Supabase. Check your email if confirmation is enabled.'
    );
  };

  const signOutAll = async () => {
    setDemoPreset(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    if (supabase) {
      await supabase.auth.signOut();
      setSupabaseUser(null);
    }
    setLiveRole('guest');
    setLiveUserProfile(null);
    setCurrentView('home');
    showToast('Signed out');
  };

  const switchDemoPreset = (presetId: string) => {
    const preset = DEMO_ACCOUNT_PRESETS.find((p) => p.id === presetId) || null;
    setDemoPreset(preset);
    if (preset) {
      recordLoginAudit({
        userUid: preset.id,
        email: preset.email,
        fullName: preset.name,
        role: preset.role,
        authProvider: 'demo_sandbox',
        loginStatus: 'success',
      });
      if (preset.role !== 'customer') {
        setCurrentView('admin');
      } else {
        setCurrentView('account');
      }
      showToast(`Demo Sandbox: ${preset.label}`);
    }
  };

  const exitDemoMode = () => {
    setDemoPreset(null);
    setCurrentView('home');
    showToast('Exited Demo Sandbox');
  };

  const logStaffActivity = async (action: string, module: string, details: string) => {
    const entry: StaffLog = {
      id: `slog-${Date.now()}`,
      staffUid: activeAuthUid || demoPreset?.id || 'system',
      staffEmail: activeAuthEmail || demoPreset?.email || 'system',
      role: activeRole,
      action,
      module,
      details,
      createdAt: new Date().toISOString(),
    };
    setStaffLogs((prev) => [entry, ...prev]);
    await writeToSupabase('staff_logs', toStaffLogRow(entry));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'staff_logs', entry.id), entry);
      } catch {
        // non-blocking audit log
      }
    }
  };

  const saveUserProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const updated: UserProfile = {
      ...userProfile,
      ...updates,
      role: 'customer',
      updatedAt: new Date().toISOString(),
    };
    if (isDemoMode) {
      showToast('Profile updated in Demo Sandbox');
      return;
    }
    setLiveUserProfile(updated);
    if (supabaseUser && supabase) {
      await supabase.auth.updateUser({
        data: {
          full_name: updated.fullName,
          phone: updated.phone,
          dob: updated.dob,
          gender: updated.gender,
          address: updated.address,
        },
      });
    }
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid), updated);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    }
    showToast('Profile saved');
  };

  const updateMallConfig = async (config: MallConfig) => {
    const now = new Date().toISOString();
    const payload = { ...config, updatedAt: now };
    setMallConfig(payload);
    await writeToSupabase('mall_settings', { id: 'mall_config', payload, updated_at: now });
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'settings', 'mall_config'), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/mall_config');
      }
    }
    await logStaffActivity('Updated Mall Settings', 'Website Settings', config.brandName);
    showToast('Mall configuration saved');
  };

  const updateBirthdayConfig = async (config: BirthdayConfig) => {
    const now = new Date().toISOString();
    const payload = { ...config, updatedAt: now };
    setBirthdayConfig(payload);
    await writeToSupabase('mall_settings', { id: 'birthday_config', payload, updated_at: now });
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'settings', 'birthday_config'), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/birthday_config');
      }
    }
    await logStaffActivity('Updated Birthday Offer', 'Birthday Offers', `${config.couponCode} (${config.discountPercent}%)`);
    showToast('Birthday offer rules updated');
  };

  const updatePaymentConfig = async (config: PaymentGatewayConfig) => {
    const now = new Date().toISOString();
    const payload = { ...config, updatedAt: now };
    setPaymentConfig(payload);
    await writeToSupabase('mall_settings', { id: 'payment_gateway_config', payload, updated_at: now });
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'settings', 'payment_gateway_config'), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/payment_gateway_config');
      }
    }
    await logStaffActivity('Updated Payment Config', 'PhonePe / UPI QR Management', config.merchantUpiId);
    showToast('Payment gateway settings saved');
  };

  const saveCategory = async (cat: Category) => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === cat.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = cat;
        return copy;
      }
      return [...prev, cat];
    });
    await writeToSupabase('categories', toCategoryRow(cat));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'categories', cat.id), cat);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `categories/${cat.id}`);
      }
    }
    await logStaffActivity('Saved Category', 'Category Management', cat.name);
    showToast(`Category "${cat.name}" saved`);
  };

  const deleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await deleteFromSupabase('categories', id);
    if (firebaseUser && !isDemoMode) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
      }
    }
    showToast('Category removed');
  };

  const saveProduct = async (product: Product) => {
    const payload: Product = { ...product, updatedAt: new Date().toISOString() };
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === payload.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = payload;
        return copy;
      }
      return [payload, ...prev];
    });
    await writeToSupabase('products', toProductRow(payload));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'products', payload.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${payload.id}`);
      }
    }
    await logStaffActivity('Saved Product', 'Product Management', payload.name);
    showToast(`Product "${payload.name}" saved`);
  };

  const deleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await deleteFromSupabase('products', id);
    if (firebaseUser && !isDemoMode) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
      }
    }
    showToast('Product deleted');
  };

  const updateProductStock = async (id: string, quantity: number) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return;
    const nextQty = Math.max(0, quantity);
    const updated: Product = {
      ...existing,
      quantity: nextQty,
      inStock: nextQty > 0,
      updatedAt: new Date().toISOString(),
    };
    await saveProduct(updated);
    await writeToSupabase('inventory_logs', {
      id: `invlog-${Date.now()}`,
      product_id: existing.id,
      product_name: existing.name,
      previous_qty: existing.quantity,
      new_qty: nextQty,
      delta: nextQty - existing.quantity,
      reason: 'Manual Stock Update',
      updated_by: activeAuthEmail || demoPreset?.email || 'inventory-manager',
      created_at: new Date().toISOString(),
    });
  };

  const addToCart = (product: Product, qty = 1) => {
    if (!product.inStock || product.quantity <= 0) {
      showToast('This product is currently out of stock');
      return;
    }
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === product.id);
      if (found) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.quantity, i.quantity + qty) }
            : i
        );
      }
      return [...prev, { product, quantity: Math.min(product.quantity, qty) }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.quantity, qty) }
          : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon('');
  };

  const toggleWishlist = async (productId: string) => {
    const exists = wishlistIds.includes(productId);
    setWishlistIds((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    if (firebaseUser && !isDemoMode) {
      const ref = doc(db, 'users', firebaseUser.uid, 'wishlist', productId);
      try {
        if (exists) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, { productId, addedAt: new Date().toISOString() });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}/wishlist/${productId}`);
      }
    }
    showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const addSavedAddress = async (addr: Omit<UserAddress, 'id'>) => {
    const newAddr: UserAddress = { ...addr, id: `addr-${Date.now()}` };
    setSavedAddresses((prev) => [...prev, newAddr]);
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'addresses', newAddr.id), newAddr);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}/addresses/${newAddr.id}`);
      }
    }
    showToast('Delivery address saved');
  };

  const placeOrder: MallContextValue['placeOrder'] = async ({
    customerName,
    customerPhone,
    customerEmail,
    deliveryType,
    shippingAddress,
    paymentMethod,
    transactionId,
    paymentVerified,
    customItems,
    isPosOrder = false,
    discountOverride,
    couponOverride,
  }) => {
    const lineItems: OrderItem[] =
      customItems ||
      cart.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        categoryId: c.product.categoryId,
        price: c.product.discountPrice,
        originalPrice: c.product.originalPrice,
        quantity: c.quantity,
        image: c.product.images[0],
        barcode: c.product.barcode,
      }));

    const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const activeCode = (couponOverride ?? appliedCoupon).trim().toUpperCase();

    let discountAmount = discountOverride ?? 0;
    if (discountOverride === undefined && activeCode) {
      if (birthdayConfig.enabled && activeCode === birthdayConfig.couponCode.toUpperCase() && birthdayCouponEligible) {
        if (subtotal >= birthdayConfig.minPurchase) {
          discountAmount = Math.round((subtotal * birthdayConfig.discountPercent) / 100);
        }
      } else {
        const matchedOffer = offers.find(
          (o) => o.active && o.couponCode.toUpperCase() === activeCode
        );
        if (matchedOffer && subtotal >= matchedOffer.minPurchase) {
          discountAmount = Math.min(
            matchedOffer.maxDiscount,
            Math.round((subtotal * matchedOffer.discountPercent) / 100)
          );
        }
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const gstAmount = Math.round((taxable * mallConfig.gstRatePercent) / 100);
    const deliveryCharge =
      deliveryType === 'in_store_pickup' || isPosOrder || taxable >= mallConfig.freeDeliveryThreshold
        ? 0
        : mallConfig.deliveryCharge;
    const totalAmount = taxable + gstAmount + deliveryCharge;

    const uid = activeAuthUid || demoPreset?.id || 'guest-demo';
    const isDemoRecord = isDemoMode && !hasLiveAuth;
    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}`;
    const invoiceId = `inv-${Date.now()}`;
    const orderNumber = `SSM-${new Date().getFullYear()}-${String(orders.length + 1001)}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(invoices.length + 101).padStart(4, '0')}`;

    const isImmediateCash =
      paymentMethod === 'Cash on Delivery' || paymentMethod === 'Cash at Store';
    const paymentStatus: Order['paymentStatus'] = paymentVerified
      ? 'paid'
      : isImmediateCash && isPosOrder
        ? 'paid'
        : 'pending';

    const order: Order = {
      id: orderId,
      orderNumber,
      userId: uid,
      customerName,
      customerPhone,
      customerEmail,
      deliveryType,
      shippingAddress:
        deliveryType === 'in_store_pickup'
          ? 'In-Store Concierge Pickup Counter — Ground Atrium'
          : shippingAddress,
      items: lineItems,
      subtotal,
      discountAmount,
      couponCode: activeCode,
      gstAmount,
      deliveryCharge,
      totalAmount,
      paymentMethod,
      paymentStatus,
      orderStatus: paymentStatus === 'paid' ? 'confirmed' : 'pending',
      transactionId: transactionId || `TXN-${Date.now()}`,
      invoiceId,
      isPosOrder,
      isDemoData: isDemoRecord,
      createdAt: now,
    };

    const invoice: Invoice = {
      id: invoiceId,
      invoiceNumber,
      orderId,
      userId: uid,
      customerName,
      customerPhone,
      items: lineItems,
      taxableAmount: taxable,
      cgstAmount: Math.round(gstAmount / 2),
      sgstAmount: Math.round(gstAmount / 2),
      totalGst: gstAmount,
      discountAmount,
      totalAmount,
      paymentMethod,
      transactionId: order.transactionId,
      paymentStatus,
      verificationCode: `VER-${orderNumber}-${Date.now().toString(36).toUpperCase()}`,
      isPos: isPosOrder,
      isDemoData: isDemoRecord,
      createdAt: now,
    };

    const paymentRec: PaymentRecord = {
      id: `pay-${Date.now()}`,
      orderId,
      userId: uid,
      amount: totalAmount,
      method: paymentMethod,
      providerRef: order.transactionId,
      status: paymentStatus === 'paid' ? 'verified' : 'initiated',
      verifiedByServer: paymentVerified,
      isDemoData: isDemoRecord,
      createdAt: now,
    };

    setOrders((prev) => [order, ...prev]);
    setInvoices((prev) => [invoice, ...prev]);
    setPayments((prev) => [paymentRec, ...prev]);

    const updatedProducts: Product[] = [];
    const invLogs: Record<string, unknown>[] = [];
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = lineItems.find((li) => li.productId === prod.id);
        if (!bought) return prod;
        const nextQty = Math.max(0, prod.quantity - bought.quantity);
        const nextProd: Product = {
          ...prod,
          quantity: nextQty,
          inStock: nextQty > 0,
          totalUnitsSold: prod.totalUnitsSold + bought.quantity,
          todaySalesQty: prod.todaySalesQty + bought.quantity,
          monthlySalesQty: prod.monthlySalesQty + bought.quantity,
          updatedAt: now,
        };
        updatedProducts.push(nextProd);
        invLogs.push({
          id: `invlog-${Date.now()}-${prod.id}`,
          product_id: prod.id,
          product_name: prod.name,
          previous_qty: prod.quantity,
          new_qty: nextQty,
          delta: -bought.quantity,
          reason: `Order ${orderNumber}`,
          updated_by: customerEmail || uid,
          created_at: now,
        });
        return nextProd;
      })
    );

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      targetRole: 'super_admin',
      type: paymentStatus === 'paid' ? 'payment' : 'order',
      title: `Order ${orderNumber} (${paymentMethod})`,
      message: `${customerName} placed a ${isPosOrder ? 'POS' : 'Online'} order for ₹${totalAmount.toLocaleString('en-IN')}.`,
      read: false,
      createdAt: now,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Persist directly to Supabase
    await Promise.all([
      writeToSupabase('orders', toOrderRow(order)),
      writeToSupabase('invoices', toInvoiceRow(invoice)),
      writeToSupabase('payments', toPaymentRow(paymentRec)),
      writeToSupabase('notifications', toNotificationRow(newNotif)),
      updatedProducts.length > 0 ? writeToSupabase('products', updatedProducts.map(toProductRow)) : Promise.resolve(),
      invLogs.length > 0 ? writeToSupabase('inventory_logs', invLogs) : Promise.resolve(),
    ]);

    if (firebaseUser && !isDemoMode) {
      try {
        const initialOrderDoc: Order = {
          ...order,
          paymentStatus: isStaffUser ? order.paymentStatus : 'pending',
          orderStatus: isStaffUser ? order.orderStatus : 'pending',
        };
        await setDoc(doc(db, 'orders', order.id), initialOrderDoc);
        await setDoc(doc(db, 'invoices', invoice.id), invoice);
        if (!isStaffUser && order.paymentStatus === 'paid') {
          await updateDoc(doc(db, 'orders', order.id), {
            paymentStatus: 'paid',
            orderStatus: 'confirmed',
            transactionId: order.transactionId,
            invoiceId: invoice.id,
            updatedAt: now,
          });
        }
        await setDoc(doc(db, 'payments', paymentRec.id), {
          ...paymentRec,
          status: isStaffUser ? paymentRec.status : 'initiated',
          verifiedByServer: isStaffUser ? paymentRec.verifiedByServer : false,
        });
        await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `orders/${order.id}`);
      }
    }

    if (!customItems) {
      clearCart();
    }
    setActiveInvoice(invoice);
    showToast(`Order ${orderNumber} & GST Invoice ${invoiceNumber} generated`);
    return { order, invoice };
  };

  const updateOrderStatus = async (orderId: string, status: Order['orderStatus']) => {
    const now = new Date().toISOString();
    let updatedOrder: Order | undefined;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          updatedOrder = { ...o, orderStatus: status, updatedAt: now };
          return updatedOrder;
        }
        return o;
      })
    );
    if (updatedOrder) {
      await writeToSupabase('orders', toOrderRow(updatedOrder));
    } else if (supabase && supabaseStatusRef.current === 'connected') {
      await supabase.from('orders').update({ order_status: status, updated_at: now }).eq('id', orderId);
    }
    if (firebaseUser && !isDemoMode) {
      try {
        await updateDoc(doc(db, 'orders', orderId), { orderStatus: status, updatedAt: now });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    }
    await logStaffActivity('Updated Order Status', 'Order Management', `${orderId} -> ${status}`);
    showToast(`Order marked ${status}`);
  };

  const saveOffer = async (offer: Offer) => {
    setOffers((prev) => {
      const idx = prev.findIndex((o) => o.id === offer.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = offer;
        return copy;
      }
      return [offer, ...prev];
    });
    await writeToSupabase('offers', toOfferRow(offer));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'offers', offer.id), offer);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `offers/${offer.id}`);
      }
    }
    await logStaffActivity('Saved Promotional Offer', 'Offers & Discounts', `${offer.couponCode} (${offer.discountPercent}%)`);
    showToast(`Offer ${offer.couponCode} saved`);
  };

  const deleteOffer = async (id: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
    await deleteFromSupabase('offers', id);
    if (firebaseUser && !isDemoMode) {
      try {
        await deleteDoc(doc(db, 'offers', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `offers/${id}`);
      }
    }
    showToast('Offer deleted');
  };

  const submitFeedback: MallContextValue['submitFeedback'] = async (entry) => {
    const uid = activeAuthUid || demoPreset?.id || 'guest-demo';
    const item: Feedback = {
      ...entry,
      id: `fb-${Date.now()}`,
      userId: uid,
      status: 'open',
      isDemoData: isDemoMode && !hasLiveAuth,
      createdAt: new Date().toISOString(),
    };
    setFeedbacks((prev) => [item, ...prev]);
    await writeToSupabase('feedback', toFeedbackRow(item));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'feedback', item.id), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `feedback/${item.id}`);
      }
    }
    showToast('Thank you! Your feedback has been recorded.');
  };

  const replyFeedback = async (id: string, adminReply: string, status: Feedback['status']) => {
    const now = new Date().toISOString();
    const existing = feedbacks.find((f) => f.id === id);
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === id ? { ...f, adminReply, status, updatedAt: now } : f))
    );
    if (existing) {
      const updated = { ...existing, adminReply, status, updatedAt: now };
      await writeToSupabase('feedback', toFeedbackRow(updated));
      if (firebaseUser && !isDemoMode) {
        try {
          await setDoc(doc(db, 'feedback', id), updated);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `feedback/${id}`);
        }
      }
    }
    await logStaffActivity('Replied to Feedback', 'Customer Feedback', `${id} (${status})`);
    showToast('Feedback response saved');
  };

  const saveCctvCamera = async (cam: CctvCamera) => {
    const payload = { ...cam, updatedAt: new Date().toISOString() };
    setCctvCameras((prev) => {
      const idx = prev.findIndex((c) => c.id === payload.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = payload;
        return copy;
      }
      return [...prev, payload];
    });
    await writeToSupabase('cctv_cameras', toCctvRow(payload));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'cctv_cameras', payload.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `cctv_cameras/${payload.id}`);
      }
    }
    await logStaffActivity('Updated CCTV Camera', 'CCTV Management', `${payload.cameraCode} -> ${payload.status}`);
    showToast(`Camera ${payload.cameraCode} updated`);
  };

  const addSecurityLog = async (log: Omit<SecurityLog, 'id' | 'createdAt'>) => {
    const item: SecurityLog = {
      ...log,
      id: `seclog-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setSecurityLogs((prev) => [item, ...prev]);
    await writeToSupabase('security_logs', toSecurityLogRow(item));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'security_logs', item.id), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `security_logs/${item.id}`);
      }
    }
    await logStaffActivity('Logged Security Incident', 'CCTV Management', item.incidentTitle);
    showToast('Security incident logged');
  };

  const resolveSecurityLog = async (id: string, status: SecurityLog['status']) => {
    const existing = securityLogs.find((l) => l.id === id);
    if (!existing) return;
    const updated = { ...existing, status };
    setSecurityLogs((prev) => prev.map((l) => (l.id === id ? updated : l)));
    await writeToSupabase('security_logs', toSecurityLogRow(updated));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'security_logs', id), { ...updated, updatedAt: new Date().toISOString() });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `security_logs/${id}`);
      }
    }
    showToast(`Incident marked ${status}`);
  };

  const updateSlotStatus = async (slotId: string, status: ParkingSlot['status']) => {
    const existing = parkingSlots.find((s) => s.id === slotId);
    if (!existing) return;
    const updated: ParkingSlot = { ...existing, status, updatedAt: new Date().toISOString() };
    setParkingSlots((prev) => prev.map((s) => (s.id === slotId ? updated : s)));
    await writeToSupabase('parking_slots', toParkingSlotRow(updated));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'parking_slots', slotId), updated);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `parking_slots/${slotId}`);
      }
    }
  };

  const checkInVehicle = async (slotId: string, vehicleNumber: string) => {
    const slot = parkingSlots.find((s) => s.id === slotId);
    if (!slot) throw new Error('Parking slot not found');
    const now = new Date().toISOString();
    const ticketCode = `PKG-${new Date().getFullYear()}-${String(parkingRecords.length + 101)}`;
    const record: ParkingRecord = {
      id: `pk-${Date.now()}`,
      ticketCode,
      slotId,
      slotCode: slot.slotCode,
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      vehicleType: slot.vehicleType,
      entryTime: now,
      feeAmount: slot.vehicleType === 'four_wheeler' ? 40 : 20,
      paymentStatus: 'pending',
      status: 'parked',
      recordedByUid: activeAuthUid || demoPreset?.id || 'parking-staff',
      isDemoData: isDemoMode && !hasLiveAuth,
      createdAt: now,
    };
    setParkingRecords((prev) => [record, ...prev]);
    const updatedSlot: ParkingSlot = { ...slot, status: 'occupied', currentTicketId: record.id, updatedAt: now };
    setParkingSlots((prev) => prev.map((s) => (s.id === slotId ? updatedSlot : s)));

    await Promise.all([
      writeToSupabase('parking_records', toParkingRecordRow(record)),
      writeToSupabase('parking_slots', toParkingSlotRow(updatedSlot)),
    ]);

    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'parking_records', record.id), record);
        await setDoc(doc(db, 'parking_slots', slotId), updatedSlot);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `parking_records/${record.id}`);
      }
    }
    await logStaffActivity('Checked In Vehicle', 'Parking Management', `${record.vehicleNumber} -> Slot ${slot.slotCode}`);
    showToast(`Parking Ticket ${ticketCode} issued for ${record.vehicleNumber}`);
    return record;
  };

  const checkOutVehicle = async (recordId: string) => {
    const rec = parkingRecords.find((r) => r.id === recordId);
    if (!rec) return null;
    const now = new Date().toISOString();
    const hours = Math.max(1, Math.ceil((Date.now() - new Date(rec.entryTime).getTime()) / 3600000));
    const ratePerHour = rec.vehicleType === 'four_wheeler' ? 40 : 20;
    const finalFee = hours * ratePerHour;
    const updatedRec: ParkingRecord = {
      ...rec,
      exitTime: now,
      feeAmount: finalFee,
      paymentStatus: 'paid',
      status: 'exited',
    };
    setParkingRecords((prev) => prev.map((r) => (r.id === recordId ? updatedRec : r)));
    await writeToSupabase('parking_records', toParkingRecordRow(updatedRec));

    const slot = parkingSlots.find((s) => s.id === rec.slotId);
    if (slot) {
      const updatedSlot: ParkingSlot = { ...slot, status: 'available', currentTicketId: '', updatedAt: now };
      setParkingSlots((prev) => prev.map((s) => (s.id === slot.id ? updatedSlot : s)));
      await writeToSupabase('parking_slots', toParkingSlotRow(updatedSlot));
      if (firebaseUser && !isDemoMode) {
        await setDoc(doc(db, 'parking_slots', slot.id), updatedSlot);
      }
    }
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'parking_records', recordId), updatedRec);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `parking_records/${recordId}`);
      }
    }
    await logStaffActivity('Checked Out Vehicle', 'Parking Management', `${rec.vehicleNumber} (₹${finalFee})`);
    showToast(`Exit receipt generated for ${rec.vehicleNumber} · ₹${finalFee}`);
    return updatedRec;
  };

  const saveStaffMember = async (member: StaffMember) => {
    const payload = { ...member, updatedAt: new Date().toISOString() };
    setStaffList((prev) => {
      const idx = prev.findIndex((s) => s.id === payload.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = payload;
        return copy;
      }
      return [...prev, payload];
    });
    await writeToSupabase('staff', toStaffRow(payload));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'staff', payload.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `staff/${payload.id}`);
      }
    }
    await logStaffActivity('Updated Staff Role', 'Staff Management', `${payload.name} (${payload.role})`);
    showToast(`Staff member ${payload.name} saved`);
  };

  const saveEmployee = async (emp: EmployeeRecord) => {
    setEmployees((prev) => {
      const idx = prev.findIndex((e) => e.id === emp.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = emp;
        return copy;
      }
      return [emp, ...prev];
    });
    await writeToSupabase('employees', toEmployeeRow(emp));
    await logStaffActivity('Saved Employee Record', 'Employee Management', `${emp.employeeCode} — ${emp.fullName}`);
    showToast(`Employee ${emp.fullName} saved`);
  };

  const deleteEmployee = async (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    await deleteFromSupabase('employees', id);
    await logStaffActivity('Removed Employee Record', 'Employee Management', id);
    showToast('Employee record removed');
  };

  const addExpense = async (exp: Omit<Expense, 'id' | 'createdAt'>) => {
    const item: Expense = {
      ...exp,
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [item, ...prev]);
    await writeToSupabase('expenses', toExpenseRow(item));
    if (firebaseUser && !isDemoMode) {
      try {
        await setDoc(doc(db, 'expenses', item.id), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `expenses/${item.id}`);
      }
    }
    await logStaffActivity('Recorded Expense', 'Expense Management', `${item.title} (₹${item.amount})`);
    showToast(`Expense "${item.title}" added`);
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (supabase && supabaseStatusRef.current === 'connected') {
      await supabase.from('notifications').update({ read: true }).eq('id', id);
    }
    if (firebaseUser && !isDemoMode) {
      try {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      } catch {
        // ignore if local demo notification
      }
    }
  };

  const syncAllToSupabase = async (): Promise<boolean> => {
    setIsSyncingSupabase(true);
    try {
      const status = await refreshSupabaseStatus();
      if (status !== 'connected') {
        showToast(
          status === 'schema_missing'
            ? 'Run supabase/schema.sql in your Supabase SQL Editor first'
            : 'Unable to reach Supabase project from this browser'
        );
        return false;
      }
      await syncAllMallDataToSupabase({
        mallConfig,
        birthdayConfig,
        paymentConfig,
        categories,
        products,
        orders,
        invoices,
        payments,
        offers,
        feedbacks,
        cctvCameras,
        securityLogs,
        parkingSlots,
        parkingRecords,
        staffList,
        employees,
        expenses,
        staffLogs,
        loginRecords,
        notifications,
      });
      await logStaffActivity('Synced Full Mall Database', 'Supabase Sync', `${products.length} products, ${orders.length} orders, ${employees.length} employees`);
      showToast('All 19 mall tables synced to Supabase successfully');
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Supabase sync failed');
      return false;
    } finally {
      setIsSyncingSupabase(false);
    }
  };

  const seedDemoCatalogToFirestore = async () => {
    if (!firebaseUser) {
      showToast('Please sign in with Google Admin first to sync to Firestore');
      return;
    }
    try {
      await setDoc(doc(db, 'settings', 'mall_config'), mallConfig);
      await setDoc(doc(db, 'settings', 'birthday_config'), birthdayConfig);
      await Promise.all([
        ...INITIAL_CATEGORIES.map((c) => setDoc(doc(db, 'categories', c.id), c)),
        ...INITIAL_PRODUCTS.slice(0, 10).map((p) => setDoc(doc(db, 'products', p.id), p)),
        ...INITIAL_OFFERS.map((o) => setDoc(doc(db, 'offers', o.id), o)),
        ...INITIAL_PARKING_SLOTS.slice(0, 8).map((s) => setDoc(doc(db, 'parking_slots', s.id), s)),
      ]);
      showToast('Sample mall catalog synced to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed_catalog');
    }
  };

  const value: MallContextValue = {
    darkMode,
    toggleDarkMode,
    currentView,
    setCurrentView,
    selectedCategoryId,
    openCategoryPage,
    selectedProduct,
    setSelectedProduct,
    activeInvoice,
    setActiveInvoice,
    authReady,
    firebaseUser,
    supabaseUser,
    userProfile,
    activeRole,
    isStaffUser,
    isDemoMode,
    demoPreset,
    signInWithGoogle,
    signInWithSupabase,
    signUpWithSupabase,
    signOutAll,
    switchDemoPreset,
    exitDemoMode,
    saveUserProfile,
    mallConfig,
    updateMallConfig,
    birthdayConfig,
    updateBirthdayConfig,
    paymentConfig,
    updatePaymentConfig,
    isBirthdayMonth,
    birthdayCouponEligible,
    categories,
    saveCategory,
    deleteCategory,
    products,
    saveProduct,
    deleteProduct,
    updateProductStock,
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    appliedCoupon,
    setAppliedCoupon,
    wishlistIds,
    toggleWishlist,
    savedAddresses,
    addSavedAddress,
    orders,
    invoices,
    payments,
    placeOrder,
    updateOrderStatus,
    offers,
    saveOffer,
    deleteOffer,
    feedbacks,
    submitFeedback,
    replyFeedback,
    cctvCameras,
    saveCctvCamera,
    securityLogs,
    addSecurityLog,
    resolveSecurityLog,
    parkingSlots,
    parkingRecords,
    checkInVehicle,
    checkOutVehicle,
    updateSlotStatus,
    staffList,
    saveStaffMember,
    employees,
    saveEmployee,
    deleteEmployee,
    staffLogs,
    loginRecords,
    recordLoginAudit,
    expenses,
    addExpense,
    notifications,
    markNotificationRead,
    dataScopeFilter,
    setDataScopeFilter,
    seedDemoCatalogToFirestore,
    supabaseStatus,
    supabaseMessage,
    isSyncingSupabase,
    refreshSupabaseStatus,
    syncAllToSupabase,
    serverIntegrations,
    toastMessage,
    showToast,
  };

  return <MallContext.Provider value={value}>{children}</MallContext.Provider>;
}

export function useMall(): MallContextValue {
  const ctx = useContext(MallContext);
  if (!ctx) throw new Error('useMall must be used inside MallProvider');
  return ctx;
}
