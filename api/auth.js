import crypto from 'node:crypto';

const TOKEN_SECRET = process.env.TOKEN_SECRET || 'ipmaia-rides-dev-secret-2026';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 horas

export function hashPassword(password) {
  return crypto.createHash('sha256').update(`${password}:ipmaia-salt`).digest('hex');
}

export function createToken(user) {
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;

  const [encodedPayload, providedSignature] = token.split('.');
  const expectedSignature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (providedSignature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Autenticação obrigatória. Envia o token Bearer.' });
  }

  const token = header.slice(7).trim();
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: 'Token inválido ou expirado. Inicia sessão novamente.' });
  }

  req.user = payload;
  next();
}
