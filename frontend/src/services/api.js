// Cliente de API para o IPMAIA Rides
// - Em desenvolvimento (ou com VITE_API_URL definido), comunica com a API Express real.
// - Quando publicado estaticamente no GitHub Pages (onde não existe servidor Node/Express),
//   ativa automaticamente o modo GitHub Pages usando ./api/rides.json + localStorage.

const CONFIGURED_API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';
const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

const API_BASE_URL = CONFIGURED_API_URL || (IS_LOCALHOST ? 'http://localhost:3001/api' : '');
const STORAGE_RIDES_KEY = 'ipmaia_rides_ghpages_rides_v1';
const STORAGE_USERS_KEY = 'ipmaia_rides_ghpages_users_v1';
const STORAGE_TOKEN_KEY = 'ipmaia_rides_token';
const STORAGE_USER_KEY = 'ipmaia_rides_user';

let activeMode = API_BASE_URL ? 'express' : 'github-pages';

const DEFAULT_GH_USERS = [
  {
    id: 1,
    name: 'Martim Ribeiro',
    email: 'martim@ipmaia.pt',
    phoneNumber: '912345678',
    role: 'Estudante',
    password: '123456',
  },
  {
    id: 2,
    name: 'Inês Ferreira',
    email: 'ines@ipmaia.pt',
    phoneNumber: '934567890',
    role: 'Estudante',
    password: '123456',
  },
];

export function getApiMode() {
  return activeMode;
}

export function getStoredToken() {
  return localStorage.getItem(STORAGE_TOKEN_KEY) || '';
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(STORAGE_TOKEN_KEY, token);
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
}

function enrichRide(ride) {
  const occupiedSeats = Array.isArray(ride.passengers) ? ride.passengers.length : 0;
  return {
    ...ride,
    occupiedSeats,
    availableSeats: Math.max(0, ride.maxSeats - occupiedSeats),
  };
}

async function ensureGhRides() {
  const saved = localStorage.getItem(STORAGE_RIDES_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  const response = await fetch('./api/rides.json');
  if (!response.ok) {
    throw new Error('Não foi possível carregar os dados iniciais das viagens.');
  }
  const data = await response.json();
  const rides = data.rides || [];
  localStorage.setItem(STORAGE_RIDES_KEY, JSON.stringify(rides));
  return rides;
}

function saveGhRides(rides) {
  localStorage.setItem(STORAGE_RIDES_KEY, JSON.stringify(rides));
}

function ensureGhUsers() {
  const saved = localStorage.getItem(STORAGE_USERS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_GH_USERS));
  return [...DEFAULT_GH_USERS];
}

function saveGhUsers(users) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

async function requestExpress(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new TypeError('NO_EXPRESS_URL');
  }

  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Erro HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  activeMode = 'express';
  return payload;
}

function isNetworkFailure(error) {
  return error instanceof TypeError;
}

export async function fetchRides(filters = {}) {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.onlyAvailable) params.set('onlyAvailable', 'true');
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const data = await requestExpress(`/rides${query}`);
    return { rides: data.rides, mode: 'express' };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    let rides = (await ensureGhRides()).map(enrichRide);

    if (filters.q?.trim()) {
      const term = filters.q.trim().toLowerCase();
      rides = rides.filter(
        (r) =>
          r.origin.toLowerCase().includes(term) ||
          r.destination.toLowerCase().includes(term) ||
          r.ownerName.toLowerCase().includes(term) ||
          (r.vehicle || '').toLowerCase().includes(term)
      );
    }

    if (filters.onlyAvailable) {
      rides = rides.filter((r) => r.availableSeats > 0);
    }

    rides.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
    return { rides, mode: 'github-pages' };
  }
}

export async function fetchRideById(id) {
  try {
    const data = await requestExpress(`/rides/${id}`);
    return { ride: data.ride, mode: 'express' };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const rides = await ensureGhRides();
    const found = rides.find((r) => r.id === Number(id));
    if (!found) {
      throw new Error('Viagem não encontrada.');
    }
    return { ride: enrichRide(found), mode: 'github-pages' };
  }
}

export async function loginUser(email, password) {
  try {
    const data = await requestExpress('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    saveSession(data.token, data.user);
    return data;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const users = ensureGhUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('Email ou palavra-passe incorretos.');
    }
    const user = {
      id: found.id,
      name: found.name,
      email: found.email,
      phoneNumber: found.phoneNumber,
      role: found.role,
    };
    const token = `ghpages-demo-token-${user.id}`;
    saveSession(token, user);
    return { token, user };
  }
}

export async function registerUser({ name, email, password, phoneNumber, role }) {
  try {
    const data = await requestExpress('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phoneNumber, role }),
    });
    saveSession(data.token, data.user);
    return data;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const users = ensureGhUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Já existe uma conta registada com esse email.');
    }
    const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newRecord = {
      id: nextId,
      name: name.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber?.trim() || 'Não indicado',
      role: role === 'Docente' ? 'Docente' : 'Estudante',
      password,
    };
    users.push(newRecord);
    saveGhUsers(users);

    const user = {
      id: newRecord.id,
      name: newRecord.name,
      email: newRecord.email,
      phoneNumber: newRecord.phoneNumber,
      role: newRecord.role,
    };
    const token = `ghpages-demo-token-${user.id}`;
    saveSession(token, user);
    return { token, user };
  }
}

export async function createRide(rideInput) {
  try {
    const data = await requestExpress('/rides', {
      method: 'POST',
      body: JSON.stringify(rideInput),
    });
    return data.ride;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const user = getStoredUser();
    if (!user) {
      throw new Error('Inicia sessão para publicar uma viagem.');
    }

    const rides = await ensureGhRides();
    const nextId = rides.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    const newRide = {
      id: nextId,
      origin: rideInput.origin.trim(),
      destination: rideInput.destination.trim(),
      departureTime: rideInput.departureTime,
      pricePerSeat: Number(rideInput.pricePerSeat),
      maxSeats: Number(rideInput.maxSeats),
      passengers: [],
      vehicle: rideInput.vehicle?.trim() || 'Viatura pessoal',
      meetingPoint: rideInput.meetingPoint?.trim() || 'A combinar com o condutor',
      notes: rideInput.notes?.trim() || '',
      distanceKm: Number(rideInput.distanceKm) > 0 ? Number(rideInput.distanceKm) : 15,
      ownerId: user.id,
      ownerName: user.name,
      ownerPhone: user.phoneNumber || 'Não indicado',
      createdAt: new Date().toISOString(),
    };

    rides.push(newRide);
    saveGhRides(rides);
    return enrichRide(newRide);
  }
}

export async function participateInRide(id) {
  try {
    const data = await requestExpress(`/rides/${id}/participate`, {
      method: 'POST',
    });
    return data.ride;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const user = getStoredUser();
    if (!user) {
      throw new Error('Inicia sessão para reservar lugar.');
    }

    const rides = await ensureGhRides();
    const ride = rides.find((r) => r.id === Number(id));
    if (!ride) throw new Error('Viagem não encontrada.');
    if (ride.ownerId === user.id) {
      throw new Error('És o condutor desta viagem; não precisas de reservar lugar.');
    }
    if (ride.passengers.some((p) => p.userId === user.id)) {
      throw new Error('Já tens lugar reservado nesta viagem.');
    }
    if (ride.passengers.length >= ride.maxSeats) {
      throw new Error('Esta viagem já está lotada.');
    }

    ride.passengers.push({ userId: user.id, name: user.name });
    saveGhRides(rides);
    return enrichRide(ride);
  }
}

export async function cancelParticipation(id) {
  try {
    const data = await requestExpress(`/rides/${id}/participate`, {
      method: 'DELETE',
    });
    return data.ride;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const user = getStoredUser();
    if (!user) {
      throw new Error('Inicia sessão para cancelar a reserva.');
    }

    const rides = await ensureGhRides();
    const ride = rides.find((r) => r.id === Number(id));
    if (!ride) throw new Error('Viagem não encontrada.');

    ride.passengers = ride.passengers.filter((p) => p.userId !== user.id);
    saveGhRides(rides);
    return enrichRide(ride);
  }
}

export async function deleteRide(id) {
  try {
    await requestExpress(`/rides/${id}`, {
      method: 'DELETE',
    });
    return true;
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    activeMode = 'github-pages';
    const user = getStoredUser();
    if (!user) {
      throw new Error('Inicia sessão para eliminar esta viagem.');
    }

    const rides = await ensureGhRides();
    const target = rides.find((r) => r.id === Number(id));
    if (!target) throw new Error('Viagem não encontrada.');
    if (target.ownerId !== user.id) {
      throw new Error('Apenas o condutor pode eliminar esta viagem.');
    }

    const updated = rides.filter((r) => r.id !== Number(id));
    saveGhRides(updated);
    return true;
  }
}
