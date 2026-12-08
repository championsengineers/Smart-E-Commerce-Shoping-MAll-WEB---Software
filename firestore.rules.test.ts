/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Matches security_spec.md invariants against firestore.rules.
 */
export const dirtyDozenPayloads = [
  {
    name: 'Privilege Escalation on User Signup',
    collection: 'users/attacker_uid',
    operation: 'create',
    payload: { uid: 'attacker_uid', fullName: 'Eve', email: 'eve@example.com', role: 'super_admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'PII Cross-Read on Users',
    collection: 'users/victim_uid',
    operation: 'get',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unauthorized CCTV Access by Customer',
    collection: 'cctv_cameras',
    operation: 'list',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unauthorized Security Log Creation',
    collection: 'security_logs/log_1',
    operation: 'create',
    payload: { cameraId: 'cam_1', location: 'Gate', severity: 'high', incidentTitle: 'Test', reportedByUid: 'cust_1', status: 'open' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Order Payment Spoofing on Create',
    collection: 'orders/ord_spoof',
    operation: 'create',
    payload: { orderNumber: 'ORD-999', userId: 'cust_1', customerName: 'Cust', deliveryType: 'home_delivery', totalAmount: 100, paymentMethod: 'PhonePe', paymentStatus: 'paid', orderStatus: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Shadow Field Injection on Product',
    collection: 'products/prod_1',
    operation: 'update',
    payload: { injectedAdminFlag: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'ID Poisoning on Product',
    collection: 'products/' + 'a'.repeat(200),
    operation: 'create',
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Oversized Description DoS',
    collection: 'products/prod_dos',
    operation: 'create',
    payload: { id: 'prod_dos', name: 'Test', categoryId: 'mens', originalPrice: 10, discountPrice: 9, quantity: 1, inStock: true, brand: 'X', barcode: '123', description: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Staff Directory Tampering by Customer',
    collection: 'staff/cust_1',
    operation: 'create',
    payload: { id: 'cust_1', name: 'Cust', email: 'c@example.com', role: 'super_admin', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Cross-User Order Scraping',
    collection: 'orders',
    operation: 'list',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Feedback Author Spoofing',
    collection: 'feedback/fb_spoof',
    operation: 'create',
    payload: { userId: 'other_user', userName: 'Fake', feedbackType: 'product', rating: 5, comment: 'Great', status: 'open' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Customer Parking Slot Manipulation',
    collection: 'parking_slots/slot_a1',
    operation: 'update',
    payload: { slotCode: 'A1', zone: 'Level 1', vehicleType: 'four_wheeler', status: 'available' },
    expected: 'PERMISSION_DENIED',
  },
];
