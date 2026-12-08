import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSION_HMAC_SECRET =
  process.env.PAYMENT_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface PaymentSessionRecord {
  sessionId: string;
  transactionRef: string;
  orderId: string;
  amount: number;
  merchantUpiId: string;
  merchantName: string;
  method: string;
  status: 'initiated' | 'verified' | 'failed';
  createdAt: string;
}

const paymentSessions = new Map<string, PaymentSessionRecord>();

function signPayload(payload: string): string {
  return crypto
    .createHmac('sha256', SESSION_HMAC_SECRET)
    .update(payload)
    .digest('hex');
}

function isAllowedGatewayUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const phonepeConfigured = Boolean(
      process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_SALT_KEY
    );
    const cctvConfigured = Boolean(process.env.CCTV_NVR_GATEWAY_URL);
    const parkingSensorsConfigured = Boolean(process.env.PARKING_SENSOR_GATEWAY_URL);
    const notificationsConfigured = Boolean(process.env.NOTIFICATION_WEBHOOK_URL);
    const supabaseConfigured = Boolean(
      process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_PUBLISHABLE_KEY
    );

    res.json({
      ok: true,
      integrations: {
        phonepeConfigured,
        phonepeEnv: process.env.PHONEPE_ENV === 'production' ? 'production' : 'sandbox',
        cctvConfigured,
        parkingSensorsConfigured,
        notificationsConfigured,
        supabaseConfigured,
      },
    });
  });

  app.get('/api/supabase/schema', (_req, res) => {
    try {
      const schemaPath = path.resolve(__dirname, 'supabase', 'schema.sql');
      const sql = fs.existsSync(schemaPath)
        ? fs.readFileSync(schemaPath, 'utf-8')
        : '';
      res.json({ sql });
    } catch {
      res.status(500).json({ error: 'Unable to read Supabase schema file.' });
    }
  });

  app.post('/api/payments/upi/create-session', (req, res) => {
    const { orderId, amount, merchantUpiId, merchantName, method } = req.body ?? {};
    if (
      typeof orderId !== 'string' ||
      !orderId.trim() ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({ error: 'Valid orderId and positive amount are required.' });
    }

    const safeUpiId =
      typeof merchantUpiId === 'string' && merchantUpiId.includes('@')
        ? merchantUpiId.trim().slice(0, 80)
        : 'smartmall@upi';
    const safeMerchantName =
      typeof merchantName === 'string' && merchantName.trim()
        ? merchantName.trim().slice(0, 80)
        : 'SMART SHOPPING MALL';

    const sessionId = `PAY_${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const transactionRef = `SSM${Date.now()}${crypto.randomInt(100, 999)}`;
    const amountFixed = amount.toFixed(2);

    const upiParams = new URLSearchParams({
      pa: safeUpiId,
      pn: safeMerchantName,
      tr: transactionRef,
      tn: `Order ${orderId}`,
      am: amountFixed,
      cu: 'INR',
    });
    const upiUri = `upi://pay?${upiParams.toString()}`;

    const sessionRecord: PaymentSessionRecord = {
      sessionId,
      transactionRef,
      orderId: orderId.trim(),
      amount: Number(amountFixed),
      merchantUpiId: safeUpiId,
      merchantName: safeMerchantName,
      method: typeof method === 'string' ? method : 'PhonePe',
      status: 'initiated',
      createdAt: new Date().toISOString(),
    };
    paymentSessions.set(sessionId, sessionRecord);

    const signature = signPayload(`${sessionId}:${transactionRef}:${amountFixed}`);
    const phonepeConfigured = Boolean(
      process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_SALT_KEY
    );

    res.json({
      sessionId,
      transactionRef,
      amount: sessionRecord.amount,
      merchantUpiId: safeUpiId,
      merchantName: safeMerchantName,
      upiUri,
      sessionSignature: signature,
      phonepeConfigured,
      mode: phonepeConfigured ? 'live_gateway' : 'sandbox_test',
    });
  });

  app.post('/api/payments/upi/verify', async (req, res) => {
    const { sessionId, sessionSignature, simulateSandboxResult } = req.body ?? {};
    if (typeof sessionId !== 'string' || typeof sessionSignature !== 'string') {
      return res.status(400).json({ error: 'sessionId and sessionSignature are required.' });
    }

    const session = paymentSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Payment session not found or expired.' });
    }

    const expectedSig = signPayload(
      `${session.sessionId}:${session.transactionRef}:${session.amount.toFixed(2)}`
    );
    if (
      expectedSig.length !== sessionSignature.length ||
      !crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(sessionSignature))
    ) {
      return res.status(403).json({ error: 'Invalid payment session signature.' });
    }

    const merchantId = process.env.PHONEPE_MERCHANT_ID;
    const saltKey = process.env.PHONEPE_SALT_KEY;
    const saltIndex = process.env.PHONEPE_SALT_INDEX || '1';

    if (merchantId && saltKey) {
      try {
        const baseHost =
          process.env.PHONEPE_ENV === 'production'
            ? 'https://api.phonepe.com/apis/hermes'
            : 'https://api-preprod.phonepe.com/apis/pg-sandbox';
        const statusPath = `/pg/v1/status/${encodeURIComponent(merchantId)}/${encodeURIComponent(session.transactionRef)}`;
        const xVerify =
          crypto
            .createHash('sha256')
            .update(statusPath + saltKey)
            .digest('hex') +
          '###' +
          saltIndex;

        const apiRes = await fetch(`${baseHost}${statusPath}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-VERIFY': xVerify,
            'X-MERCHANT-ID': merchantId,
          },
        });
        const data = (await apiRes.json()) as { success?: boolean; code?: string };
        const verified = Boolean(data?.success && data?.code === 'PAYMENT_SUCCESS');
        session.status = verified ? 'verified' : 'failed';
        return res.json({
          verified,
          status: session.status,
          transactionRef: session.transactionRef,
          providerCode: data?.code || 'UNKNOWN',
          verifiedBy: 'phonepe_server_api',
          verificationCode: verified
            ? signPayload(`VERIFIED:${session.transactionRef}`).slice(0, 24).toUpperCase()
            : null,
        });
      } catch (err) {
        return res.status(502).json({
          verified: false,
          status: 'failed',
          error: 'Failed to reach PhonePe verification API.',
          details: err instanceof Error ? err.message : 'Network error',
        });
      }
    }

    if (simulateSandboxResult === 'success') {
      session.status = 'verified';
      return res.json({
        verified: true,
        status: 'verified',
        transactionRef: session.transactionRef,
        verifiedBy: 'sandbox_test_verifier',
        isSandboxTest: true,
        verificationCode: signPayload(`SANDBOX:${session.transactionRef}`)
          .slice(0, 24)
          .toUpperCase(),
      });
    }

    if (simulateSandboxResult === 'failed') {
      session.status = 'failed';
      return res.json({
        verified: false,
        status: 'failed',
        transactionRef: session.transactionRef,
        verifiedBy: 'sandbox_test_verifier',
        isSandboxTest: true,
        verificationCode: null,
      });
    }

    return res.json({
      verified: false,
      status: 'initiated',
      transactionRef: session.transactionRef,
      phonepeConfigured: false,
      message:
        'Live PhonePe API keys (PHONEPE_MERCHANT_ID, PHONEPE_SALT_KEY) are not configured on the server. Use Sandbox Test Verification or configure credentials in environment secrets.',
    });
  });

  app.get('/api/cctv/status', async (_req, res) => {
    const gatewayUrl = process.env.CCTV_NVR_GATEWAY_URL;
    if (!gatewayUrl) {
      return res.json({
        configured: false,
        status: 'unconfigured',
        message:
          'No authorized NVR/IP camera gateway configured. Set CCTV_NVR_GATEWAY_URL and CCTV_NVR_API_TOKEN on the server to connect live streams.',
      });
    }
    if (!isAllowedGatewayUrl(gatewayUrl)) {
      return res.status(400).json({
        configured: false,
        status: 'invalid_config',
        message: 'Configured NVR gateway URL is not permitted.',
      });
    }
    try {
      const response = await fetch(gatewayUrl, {
        headers: process.env.CCTV_NVR_API_TOKEN
          ? { Authorization: `Bearer ${process.env.CCTV_NVR_API_TOKEN}` }
          : undefined,
      });
      return res.json({
        configured: true,
        status: response.ok ? 'online' : 'offline',
        httpStatus: response.status,
      });
    } catch {
      return res.json({
        configured: true,
        status: 'offline',
        message: 'NVR gateway unreachable.',
      });
    }
  });

  app.get('/api/parking/sensors', async (_req, res) => {
    const sensorUrl = process.env.PARKING_SENSOR_GATEWAY_URL;
    if (!sensorUrl) {
      return res.json({
        configured: false,
        message:
          'No hardware parking sensor gateway configured. Staff can manage live slot occupancy manually.',
      });
    }
    if (!isAllowedGatewayUrl(sensorUrl)) {
      return res.status(400).json({ configured: false, message: 'Invalid sensor gateway URL.' });
    }
    try {
      const response = await fetch(sensorUrl, {
        headers: process.env.PARKING_SENSOR_API_KEY
          ? { Authorization: `Bearer ${process.env.PARKING_SENSOR_API_KEY}` }
          : undefined,
      });
      const payload = response.ok ? await response.json() : null;
      return res.json({ configured: true, connected: response.ok, telemetry: payload });
    } catch {
      return res.json({ configured: true, connected: false, telemetry: null });
    }
  });

  app.post('/api/notifications/dispatch', async (req, res) => {
    const { channel, recipient, subject, message } = req.body ?? {};
    const webhookUrl = process.env.NOTIFICATION_WEBHOOK_URL;
    if (!webhookUrl || !isAllowedGatewayUrl(webhookUrl)) {
      return res.json({
        dispatched: false,
        mode: 'in_app_only',
        message:
          'External Email/SMS webhook not configured; notification stored in-app.',
      });
    }
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, recipient, subject, message }),
      });
      return res.json({ dispatched: resp.ok, mode: 'webhook' });
    } catch {
      return res.status(502).json({ dispatched: false, mode: 'webhook_error' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SMART SHOPPING MALL server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
