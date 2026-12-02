import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { authMiddleware, createToken, hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'db.json');

const INITIAL_DATA = {
  users: [
    {
      id: 1,
      name: 'Martim Ribeiro',
      email: 'martim@ipmaia.pt',
      phoneNumber: '912345678',
      role: 'Estudante',
      passwordHash: hashPassword('123456'),
    },
    {
      id: 2,
      name: 'Inês Ferreira',
      email: 'ines@ipmaia.pt',
      phoneNumber: '934567890',
      role: 'Estudante',
      passwordHash: hashPassword('123456'),
    },
    {
      id: 3,
      name: 'Diogo Silva',
      email: 'diogo@ipmaia.pt',
      phoneNumber: '965432109',
      role: 'Docente',
      passwordHash: hashPassword('123456'),
    },
  ],
  rides: [
    {
      id: 1,
      origin: 'Porto (Trindade)',
      destination: 'IPMAIA Campus (Castêlo da Maia)',
      departureTime: '2026-12-03T08:15',
      pricePerSeat: 1.5,
      maxSeats: 3,
      passengers: [
        { userId: 2, name: 'Inês Ferreira' },
      ],
      vehicle: 'Renault Clio (Gasolina)',
      meetingPoint: 'Junto à saída principal do Metro da Trindade',
      notes: 'Saída pontual às 08h15. Aceito mochilas na bagageira.',
      distanceKm: 16,
      ownerId: 1,
      ownerName: 'Martim Ribeiro',
      ownerPhone: '912345678',
      createdAt: '2026-12-01T18:30:00.000Z',
    },
    {
      id: 2,
      origin: 'Matosinhos Sul',
      destination: 'IPMAIA Campus (Castêlo da Maia)',
      departureTime: '2026-12-03T08:40',
      pricePerSeat: 1.8,
      maxSeats: 4,
      passengers: [],
      vehicle: 'Peugeot e-208 (Elétrico)',
      meetingPoint: 'Rotunda da Anémona / Paragem de autocarro',
      notes: 'Viagem 100% elétrica. Passo pela Via Norte.',
      distanceKm: 19,
      ownerId: 2,
      ownerName: 'Inês Ferreira',
      ownerPhone: '934567890',
      createdAt: '2026-12-01T19:10:00.000Z',
    },
    {
      id: 3,
      origin: 'IPMAIA Campus (Castêlo da Maia)',
      destination: 'Vila Nova de Gaia (El Corte Inglés)',
      departureTime: '2026-12-03T18:00',
      pricePerSeat: 2.0,
      maxSeats: 3,
      passengers: [
        { userId: 1, name: 'Martim Ribeiro' },
        { userId: 2, name: 'Inês Ferreira' },
      ],
      vehicle: 'Volkswagen Golf (Gasóleo)',
      meetingPoint: 'Parque de estacionamento sul do campus',
      notes: 'Paragem rápida na Estação de Campanhã se necessário.',
      distanceKm: 23,
      ownerId: 3,
      ownerName: 'Diogo Silva',
      ownerPhone: '965432109',
      createdAt: '2026-12-01T20:05:00.000Z',
    },
    {
      id: 4,
      origin: 'Maia Centro (Fórum da Maia)',
      destination: 'IPMAIA Campus (Castêlo da Maia)',
      departureTime: '2026-12-04T09:00',
      pricePerSeat: 1.0,
      maxSeats: 2,
      passengers: [
        { userId: 1, name: 'Martim Ribeiro' },
        { userId: 3, name: 'Diogo Silva' },
      ],
      vehicle: 'Toyota Yaris (Híbrido)',
      meetingPoint: 'Frente à estação de Metro Fórum Maia',
      notes: 'Trajeto curto de 12 minutos.',
      distanceKm: 8,
      ownerId: 2,
      ownerName: 'Inês Ferreira',
      ownerPhone: '934567890',
      createdAt: '2026-12-02T08:00:00.000Z',
    },
  ],
};

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DATA, null, 2), 'utf8');
    return structuredClone(INITIAL_DATA);
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
  };
}

function enrichRide(ride) {
  const occupiedSeats = Array.isArray(ride.passengers) ? ride.passengers.length : 0;
  return {
    ...ride,
    occupiedSeats,
    availableSeats: Math.max(0, ride.maxSeats - occupiedSeats),
  };
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Estado da API
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'IPMAIA Rides Express API',
    version: '0.1.0',
  });
});

// Autenticação: Registo
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phoneNumber, role } = req.body || {};

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      error: 'Preenche nome, email válido e palavra-passe com pelo menos 6 caracteres.',
    });
  }

  const db = loadDb();
  const normalizedEmail = email.trim().toLowerCase();

  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'Já existe uma conta registada com esse email.' });
  }

  const nextId = db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
  const newUser = {
    id: nextId,
    name: name.trim(),
    email: normalizedEmail,
    phoneNumber: (phoneNumber || '').trim() || 'Não indicado',
    role: role === 'Docente' ? 'Docente' : 'Estudante',
    passwordHash: hashPassword(password),
  };

  db.users.push(newUser);
  saveDb(db);

  const token = createToken(newUser);
  return res.status(201).json({ token, user: toPublicUser(newUser) });
});

// Autenticação: Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Indica o email e a palavra-passe.' });
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Email ou palavra-passe incorretos.' });
  }

  const token = createToken(user);
  return res.json({ token, user: toPublicUser(user) });
});

// Utilizador autenticado atual
app.get('/api/auth/me', authMiddleware, (req, res) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user.sub);
  if (!user) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }
  return res.json({ user: toPublicUser(user) });
});

// Leitura 1: Listar viagens (com filtros opcionais)
app.get('/api/rides', (req, res) => {
  const { q, origin, destination, onlyAvailable } = req.query;
  const db = loadDb();
  let rides = db.rides.map(enrichRide);

  if (q && String(q).trim()) {
    const term = String(q).trim().toLowerCase();
    rides = rides.filter(
      (r) =>
        r.origin.toLowerCase().includes(term) ||
        r.destination.toLowerCase().includes(term) ||
        r.ownerName.toLowerCase().includes(term) ||
        (r.vehicle || '').toLowerCase().includes(term)
    );
  }

  if (origin && String(origin).trim()) {
    const term = String(origin).trim().toLowerCase();
    rides = rides.filter((r) => r.origin.toLowerCase().includes(term));
  }

  if (destination && String(destination).trim()) {
    const term = String(destination).trim().toLowerCase();
    rides = rides.filter((r) => r.destination.toLowerCase().includes(term));
  }

  if (onlyAvailable === 'true') {
    rides = rides.filter((r) => r.availableSeats > 0);
  }

  rides.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
  return res.json({ rides, total: rides.length });
});

// Leitura 2: Detalhe de uma viagem
app.get('/api/rides/:id', (req, res) => {
  const rideId = Number(req.params.id);
  const db = loadDb();
  const ride = db.rides.find((r) => r.id === rideId);

  if (!ride) {
    return res.status(404).json({ error: 'Viagem não encontrada.' });
  }

  return res.json({ ride: enrichRide(ride) });
});

// Escrita 1: Criar nova viagem (requer token)
app.post('/api/rides', authMiddleware, (req, res) => {
  const { origin, destination, departureTime, pricePerSeat, maxSeats, vehicle, meetingPoint, notes, distanceKm } =
    req.body || {};

  if (!origin?.trim() || !destination?.trim() || !departureTime) {
    return res.status(400).json({ error: 'Origem, destino e data/hora de partida são obrigatórios.' });
  }

  const parsedSeats = Number(maxSeats);
  const parsedPrice = Number(pricePerSeat);
  if (!Number.isInteger(parsedSeats) || parsedSeats < 1 || parsedSeats > 7) {
    return res.status(400).json({ error: 'O número de lugares disponíveis deve estar entre 1 e 7.' });
  }
  if (Number.isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > 50) {
    return res.status(400).json({ error: 'O contributo por lugar deve estar entre 0€ e 50€.' });
  }

  const db = loadDb();
  const owner = db.users.find((u) => u.id === req.user.sub);
  if (!owner) {
    return res.status(401).json({ error: 'Utilizador autenticado não encontrado.' });
  }

  const nextId = db.rides.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  const newRide = {
    id: nextId,
    origin: origin.trim(),
    destination: destination.trim(),
    departureTime,
    pricePerSeat: Number(parsedPrice.toFixed(2)),
    maxSeats: parsedSeats,
    passengers: [],
    vehicle: (vehicle || '').trim() || 'Viatura pessoal',
    meetingPoint: (meetingPoint || '').trim() || 'A combinar com o condutor',
    notes: (notes || '').trim(),
    distanceKm: Number(distanceKm) > 0 ? Number(distanceKm) : 15,
    ownerId: owner.id,
    ownerName: owner.name,
    ownerPhone: owner.phoneNumber,
    createdAt: new Date().toISOString(),
  };

  db.rides.push(newRide);
  saveDb(db);

  return res.status(201).json({ ride: enrichRide(newRide) });
});

// Escrita 2: Reservar lugar numa viagem (requer token)
app.post('/api/rides/:id/participate', authMiddleware, (req, res) => {
  const rideId = Number(req.params.id);
  const db = loadDb();
  const ride = db.rides.find((r) => r.id === rideId);

  if (!ride) {
    return res.status(404).json({ error: 'Viagem não encontrada.' });
  }

  if (ride.ownerId === req.user.sub) {
    return res.status(400).json({ error: 'És o condutor desta viagem; não precisas de reservar lugar.' });
  }

  if (ride.passengers.some((p) => p.userId === req.user.sub)) {
    return res.status(409).json({ error: 'Já tens lugar reservado nesta viagem.' });
  }

  if (ride.passengers.length >= ride.maxSeats) {
    return res.status(409).json({ error: 'Esta viagem já está lotada.' });
  }

  ride.passengers.push({ userId: req.user.sub, name: req.user.name });
  saveDb(db);

  return res.json({ ride: enrichRide(ride), message: 'Lugar reservado com sucesso.' });
});

// Escrita 3: Cancelar reserva própria (requer token)
app.delete('/api/rides/:id/participate', authMiddleware, (req, res) => {
  const rideId = Number(req.params.id);
  const db = loadDb();
  const ride = db.rides.find((r) => r.id === rideId);

  if (!ride) {
    return res.status(404).json({ error: 'Viagem não encontrada.' });
  }

  const before = ride.passengers.length;
  ride.passengers = ride.passengers.filter((p) => p.userId !== req.user.sub);

  if (ride.passengers.length === before) {
    return res.status(404).json({ error: 'Não tens reserva ativa nesta viagem.' });
  }

  saveDb(db);
  return res.json({ ride: enrichRide(ride), message: 'Reserva cancelada.' });
});

// Escrita 4: Eliminar viagem (apenas o condutor, requer token)
app.delete('/api/rides/:id', authMiddleware, (req, res) => {
  const rideId = Number(req.params.id);
  const db = loadDb();
  const index = db.rides.findIndex((r) => r.id === rideId);

  if (index === -1) {
    return res.status(404).json({ error: 'Viagem não encontrada.' });
  }

  if (db.rides[index].ownerId !== req.user.sub) {
    return res.status(403).json({ error: 'Apenas o condutor pode eliminar esta viagem.' });
  }

  db.rides.splice(index, 1);
  saveDb(db);

  return res.json({ message: 'Viagem eliminada com sucesso.' });
});

app.listen(PORT, () => {
  console.log(`IPMAIA Rides Express API a correr em http://localhost:${PORT}/api`);
});
