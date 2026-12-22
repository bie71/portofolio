const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hexToBytes(hex) {
  const clean = String(hex).replace(/^0x/i, '').replace(/\s+/g, '');
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    throw new Error('Format Hex tidak valid.');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    out[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return out;
}

export function bytesToB64(bytes) {
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

export function b64ToBytes(input) {
  const clean = String(input).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!clean) return new Uint8Array();
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  let bin;
  try {
    bin = atob(padded);
  } catch {
    throw new Error('Format Base64 tidak valid.');
  }
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function bytesToB64Url(bytes) {
  return bytesToB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function stringToB64Url(str) {
  return bytesToB64Url(textEncoder.encode(str));
}

export function utf8Bytes(str) {
  return textEncoder.encode(str);
}

export function bytesToUtf8(bytes) {
  return textDecoder.decode(bytes);
}

export function concatBytes(...parts) {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function randomBytes(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}

export function bytesToBigInt(bytes) {
  const hex = bytesToHex(bytes);
  return hex ? BigInt('0x' + hex) : 0n;
}

export function bigIntToBytes(value, fixedLength = 0) {
  let hex = value.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  if (fixedLength) hex = hex.padStart(fixedLength * 2, '0');
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    out[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return out;
}

export function modPow(base, exponent, modulus) {
  let result = 1n;
  let b = base % modulus;
  let e = exponent;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % modulus;
    b = (b * b) % modulus;
    e >>= 1n;
  }
  return result;
}

/* ============================================================
   P-256 (secp256r1) helpers for raw ECDH keys (Go crypto/ecdh)
   ============================================================ */
const P256_P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
const P256_A = P256_P - 3n;
const P256_N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const P256_GX = 0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n;
const P256_GY = 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n;

function modP(value) {
  const r = value % P256_P;
  return r < 0n ? r + P256_P : r;
}

function modInvP(value) {
  let a = modP(value);
  if (a === 0n) throw new Error('Inverse modulo tidak terdefinisi.');
  let t = 0n;
  let newT = 1n;
  let r = P256_P;
  let newR = a;
  while (newR !== 0n) {
    const q = r / newR;
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r !== 1n) throw new Error('Inverse modulo tidak ditemukan.');
  return t < 0n ? t + P256_P : t;
}

function pointDouble(point) {
  if (!point) return null;
  const [x1, y1] = point;
  if (y1 === 0n) return null;
  const lambda = modP((3n * x1 * x1 + P256_A) * modInvP(2n * y1));
  const x3 = modP(lambda * lambda - 2n * x1);
  const y3 = modP(lambda * (x1 - x3) - y1);
  return [x3, y3];
}

function pointAdd(p1, p2) {
  if (!p1) return p2;
  if (!p2) return p1;
  if (p1[0] === p2[0]) {
    if (modP(p1[1] + p2[1]) === 0n) return null;
    return pointDouble(p1);
  }
  const lambda = modP((p2[1] - p1[1]) * modInvP(p2[0] - p1[0]));
  const x3 = modP(lambda * lambda - p1[0] - p2[0]);
  const y3 = modP(lambda * (p1[0] - x3) - p1[1]);
  return [x3, y3];
}

function pointMultiply(scalar, point) {
  let result = null;
  let addend = point;
  let e = scalar;
  while (e > 0n) {
    if (e & 1n) result = pointAdd(result, addend);
    addend = pointDouble(addend);
    e >>= 1n;
  }
  return result;
}

export function p256PublicFromPrivateBytes(privateBytes) {
  if (privateBytes.length !== 32) {
    throw new Error(`Private key P-256 raw harus 32 byte (saat ini ${privateBytes.length} byte).`);
  }
  const d = bytesToBigInt(privateBytes);
  if (d <= 0n || d >= P256_N) throw new Error('Nilai private key P-256 di luar rentang valid.');
  const point = pointMultiply(d, [P256_GX, P256_GY]);
  if (!point) throw new Error('Gagal menghitung public key P-256.');
  const out = new Uint8Array(65);
  out[0] = 4;
  out.set(bigIntToBytes(point[0], 32), 1);
  out.set(bigIntToBytes(point[1], 32), 33);
  return out;
}

export async function ecdhP256GenerateRaw() {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const dBytes = b64ToBytes(jwk.d);
  const xBytes = b64ToBytes(jwk.x);
  const yBytes = b64ToBytes(jwk.y);
  const pub = new Uint8Array(65);
  pub[0] = 4;
  pub.set(xBytes.length === 32 ? xBytes : bigIntToBytes(bytesToBigInt(xBytes), 32), 1);
  pub.set(yBytes.length === 32 ? yBytes : bigIntToBytes(bytesToBigInt(yBytes), 32), 33);
  return {
    privateKey: bytesToB64(dBytes.length === 32 ? dBytes : bigIntToBytes(bytesToBigInt(dBytes), 32)),
    publicKey: bytesToB64(pub),
  };
}

export async function ecdhP256ImportPrivateRaw(privateKeyB64) {
  const d = b64ToBytes(String(privateKeyB64).trim());
  const pub = p256PublicFromPrivateBytes(d);
  const x = bytesToB64Url(pub.slice(1, 33));
  const y = bytesToB64Url(pub.slice(33, 65));
  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    x,
    y,
    d: bytesToB64Url(d.length === 32 ? d : bigIntToBytes(bytesToBigInt(d), 32)),
    ext: true,
  };
  return crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );
}

export async function ecdhP256ImportPublicRaw(publicKeyB64) {
  const raw = b64ToBytes(String(publicKeyB64).trim());
  if (raw.length !== 65 || raw[0] !== 4) {
    throw new Error(
      `Public key P-256 raw tidak valid (harus 65 byte uncompressed diawali 0x04, saat ini ${raw.length} byte).`
    );
  }
  return crypto.subtle.importKey(
    'raw',
    raw,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
}

export function ecdhP256PublicFromPrivateBase64(privateKeyB64) {
  const d = b64ToBytes(String(privateKeyB64).trim());
  const padded = d.length === 32 ? d : bigIntToBytes(bytesToBigInt(d), 32);
  return bytesToB64(p256PublicFromPrivateBytes(padded));
}

export async function ecdhP256SharedKey(privateKeyB64, peerPublicKeyB64) {
  const priv = await ecdhP256ImportPrivateRaw(privateKeyB64);
  const pub = await ecdhP256ImportPublicRaw(peerPublicKeyB64);
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const rawShared = new Uint8Array(bits);
  // Go: base64.StdEncoding.EncodeToString(aSecretKey)[:32]
  return {
    rawShared,
    sharedKey: bytesToB64(rawShared).slice(0, 32),
  };
}

/* ============================================================
   AES helpers
   ============================================================ */
export async function aesCbcEncrypt(keyBytes, ivBytes, plaintextBytes) {
  if (ivBytes.length !== 16) throw new Error('IV AES-CBC harus 16 byte.');
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['encrypt']);
  const out = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: ivBytes }, key, plaintextBytes);
  return new Uint8Array(out);
}

export async function aesCbcDecrypt(keyBytes, ivBytes, ciphertextBytes) {
  if (ivBytes.length !== 16) throw new Error('IV AES-CBC harus 16 byte.');
  if (ciphertextBytes.length === 0 || ciphertextBytes.length % 16 !== 0) {
    throw new Error('Panjang ciphertext AES-CBC harus kelipatan 16 byte.');
  }
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['decrypt']);
  const out = await crypto.subtle.decrypt({ name: 'AES-CBC', iv: ivBytes }, key, ciphertextBytes);
  return new Uint8Array(out);
}

export async function aesGcmEncrypt(keyBytes, ivBytes, plaintextBytes, aadBytes = null) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const params = { name: 'AES-GCM', iv: ivBytes };
  if (aadBytes && aadBytes.length) params.additionalData = aadBytes;
  const out = await crypto.subtle.encrypt(params, key, plaintextBytes);
  return new Uint8Array(out);
}

export async function aesGcmDecrypt(keyBytes, ivBytes, ciphertextBytes, aadBytes = null) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['decrypt']);
  const params = { name: 'AES-GCM', iv: ivBytes };
  if (aadBytes && aadBytes.length) params.additionalData = aadBytes;
  const out = await crypto.subtle.decrypt(params, key, ciphertextBytes);
  return new Uint8Array(out);
}

export async function sha256Bytes(data) {
  const bytes = data instanceof Uint8Array ? data : utf8Bytes(String(data));
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

export async function sha256Hex(data) {
  return bytesToHex(await sha256Bytes(data));
}

/* ============================================================
   PEM / DER + RSA PKCS#1 v1.5 encryption
   ============================================================ */
export function pemToBytes(pem) {
  const body = String(pem)
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .replace(/\s+/g, '');
  if (!body) throw new Error('PEM kosong atau tidak valid.');
  const bin = atob(body);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function readDerTlv(bytes, offset = 0) {
  if (offset + 2 > bytes.length) throw new Error('DER terlalu pendek.');
  const tag = bytes[offset];
  let length = bytes[offset + 1];
  let headerLen = 2;
  if (length & 0x80) {
    const count = length & 0x7f;
    if (count === 0 || count > 4 || offset + 2 + count > bytes.length) {
      throw new Error('Panjang DER tidak valid.');
    }
    length = 0;
    for (let i = 0; i < count; i++) length = length * 256 + bytes[offset + 2 + i];
    headerLen += count;
  }
  const contentStart = offset + headerLen;
  const end = contentStart + length;
  if (end > bytes.length) throw new Error('Konten DER terpotong.');
  return { tag, contentStart, end, length };
}

function derInteger(bytes, tlv) {
  if (tlv.tag !== 0x02) throw new Error('DER INTEGER tidak ditemukan.');
  let start = tlv.contentStart;
  const end = tlv.end;
  while (start < end - 1 && bytes[start] === 0) start++;
  return bytesToBigInt(bytes.slice(start, end));
}

export function parseRsaPublicKeyPem(pem) {
  const text = String(pem);
  const bytes = pemToBytes(text);
  const outer = readDerTlv(bytes, 0);
  if (outer.tag !== 0x30) throw new Error('Struktur DER bukan SEQUENCE.');

  let rsaSeqTlv;
  if (/BEGIN RSA PUBLIC KEY/i.test(text)) {
    rsaSeqTlv = outer;
  } else {
    const algo = readDerTlv(bytes, outer.contentStart);
    if (algo.tag !== 0x30) throw new Error('AlgorithmIdentifier tidak valid.');
    const bitString = readDerTlv(bytes, algo.end);
    if (bitString.tag !== 0x03) throw new Error('PUBLIC KEY BIT STRING tidak ditemukan.');
    const inner = readDerTlv(bytes, bitString.contentStart + 1);
    if (inner.tag !== 0x30) throw new Error('RSAPublicKey SEQUENCE tidak ditemukan.');
    rsaSeqTlv = inner;
  }

  const nTlv = readDerTlv(bytes, rsaSeqTlv.contentStart);
  const n = derInteger(bytes, nTlv);
  const eTlv = readDerTlv(bytes, nTlv.end);
  const e = derInteger(bytes, eTlv);
  if (n <= 0n || e <= 0n) throw new Error('RSA public key tidak valid.');
  const keyBytesLen = Math.ceil(n.toString(16).length / 2);
  return { n, e, keyBytesLen };
}

export function rsaEncryptPkcs1v15(messageBytes, n, e) {
  const k = Math.ceil(n.toString(16).length / 2);
  if (messageBytes.length > k - 11) {
    throw new Error(`Pesan terlalu panjang untuk RSA ${k * 8}-bit (maks ${k - 11} byte).`);
  }
  const psLen = k - messageBytes.length - 3;
  const em = new Uint8Array(k);
  em[0] = 0x00;
  em[1] = 0x02;
  let filled = 0;
  while (filled < psLen) {
    const rnd = crypto.getRandomValues(new Uint8Array(psLen - filled + 8));
    for (const b of rnd) {
      if (filled >= psLen) break;
      if (b !== 0) em[2 + filled++] = b;
    }
  }
  em[2 + psLen] = 0x00;
  em.set(messageBytes, 3 + psLen);
  const m = bytesToBigInt(em);
  const c = modPow(m, e, n);
  return bigIntToBytes(c, k);
}

export async function rs256SignPem(privateKeyPem, dataString) {
  const der = pemToBytes(privateKeyPem);
  const key = await crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, utf8Bytes(dataString));
  return bytesToB64Url(new Uint8Array(sig));
}

export function formatUtcGoMillis(date) {
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  const y = date.getUTCFullYear();
  const mo = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const h = pad(date.getUTCHours());
  const mi = pad(date.getUTCMinutes());
  const s = pad(date.getUTCSeconds());
  const ms = date.getUTCMilliseconds();
  const frac = ms ? '.' + pad(ms, 3).replace(/0+$/, '') : '';
  return `${y}-${mo}-${d}T${h}:${mi}:${s}${frac}Z`;
}

export function normalizeAesKeyBytes(keyBytes) {
  if (keyBytes.length >= 32) return keyBytes.slice(0, 32);
  if (keyBytes.length >= 24) return keyBytes.slice(0, 24);
  if (keyBytes.length >= 16) return keyBytes.slice(0, 16);
  throw new Error('Key minimal 16 byte.');
}
