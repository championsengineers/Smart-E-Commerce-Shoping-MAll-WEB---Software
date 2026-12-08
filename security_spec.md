# Smart Shopping Mall Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Customers can only create or update their own `/users/{userId}` document with `role == 'customer'`. Self-escalation to admin or staff roles is blocked.
2. **PII Isolation**: Customer PII (`email`, `phone`, `dob`, `address`) is restricted to the owning user (`request.auth.uid == userId`) and authorized management staff.
3. **CCTV & Security Isolation**: `/cctv_cameras` and `/security_logs` are readable and writable strictly by `super_admin` and `security_staff`. Customers and unauthenticated users receive `PERMISSION_DENIED`.
4. **Payment & Order Integrity**: Customers cannot mark their own order `paymentStatus` as `'paid'` without a server-verified payment reference or authorized billing staff action.
5. **Path Hardening & Size Bounds**: Every single-document ID matches `^[a-zA-Z0-9_-]{1,128}$` and all strings/arrays have explicit max length bounds.

## 2. The "Dirty Dozen" Payloads
1. **Privilege Escalation on User Signup**: `users/attacker` write with `{ role: "super_admin" }` -> `PERMISSION_DENIED`.
2. **PII Cross-Read**: User B attempts `get` on `/users/userA` -> `PERMISSION_DENIED`.
3. **Unauthorized CCTV Access**: Customer attempts `list` or `get` on `/cctv_cameras` -> `PERMISSION_DENIED`.
4. **Unauthorized Security Log Tampering**: Non-security staff attempts `create` on `/security_logs` -> `PERMISSION_DENIED`.
5. **Order Payment Spoofing**: Customer creates order with `paymentStatus: 'paid'` and `paymentMethod: 'PhonePe'` directly without billing staff -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Product**: Inventory staff updates `/products/p1` with extra ghost key `injectedAdminFlag: true` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Attempt to write `/products/../../../etc/passwd` -> `PERMISSION_DENIED`.
8. **Oversized Description DoS**: Attempt to write product with 50KB description -> `PERMISSION_DENIED`.
9. **Staff Directory Tampering**: Billing staff attempts to promote self in `/staff/s1` -> `PERMISSION_DENIED`.
10. **Cross-User Order Scraping**: Customer A attempts `list` on `/orders` without `userId == uid` filter -> `PERMISSION_DENIED`.
11. **Unverified Feedback Spoofing**: User A attempts to post feedback with `userId: 'userB'` -> `PERMISSION_DENIED`.
12. **Parking Slot Manipulation by Customer**: Customer attempts to change `/parking_slots/slot1` status to `'available'` -> `PERMISSION_DENIED`.
