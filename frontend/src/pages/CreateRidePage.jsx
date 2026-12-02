import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createRide } from '../services/api';

const INITIAL_FORM = {
  origin: '',
  destination: 'IPMAIA Campus (Castêlo da Maia)',
  departureTime: '2026-12-05T08:30',
  pricePerSeat: '1.50',
  maxSeats: '3',
  vehicle: '',
  meetingPoint: '',
  distanceKm: '16',
  notes: '',
};

export default function CreateRidePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.origin.trim() || !form.destination.trim() || !form.departureTime) {
      setError('Preenche os campos obrigatórios de origem, destino e partida.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createRide(form);
      navigate(`/viagens/${created.id}`);
    } catch (err) {
      setError(err.message || 'Não foi possível publicar a viagem.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <section className="form-card">
        <h1>Publicar nova viagem</h1>
        <p className="lead">
          Para publicar uma viagem precisas de iniciar sessão com uma conta académica IPMAIA Rides.
        </p>
        <div className="form-actions">
          <Link to="/entrar" className="btn btn-primary">
            Ir para Iniciar Sessão
          </Link>
          <Link to="/" className="btn btn-outline">
            Voltar às viagens
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="form-card">
      <h1>Publicar nova viagem</h1>
      <p className="muted-text">
        Indica o trajeto, horário e lugares disponíveis. Os dados são enviados para a API (operação
        de escrita <code>POST /api/rides</code>).
      </p>

      {error && (
        <div className="inline-alert inline-alert--error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="app-form" noValidate>
        <div className="form-grid">
          <div className="field-group">
            <label htmlFor="origin">Origem *</label>
            <input
              id="origin"
              name="origin"
              type="text"
              required
              value={form.origin}
              onChange={handleChange}
              placeholder="Ex.: Porto (Casa da Música)"
            />
          </div>

          <div className="field-group">
            <label htmlFor="destination">Destino *</label>
            <input
              id="destination"
              name="destination"
              type="text"
              required
              value={form.destination}
              onChange={handleChange}
              placeholder="Ex.: IPMAIA Campus (Castêlo da Maia)"
            />
          </div>

          <div className="field-group">
            <label htmlFor="departureTime">Data e hora de partida *</label>
            <input
              id="departureTime"
              name="departureTime"
              type="datetime-local"
              required
              value={form.departureTime}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="maxSeats">Lugares disponíveis (1 a 7) *</label>
            <input
              id="maxSeats"
              name="maxSeats"
              type="number"
              min="1"
              max="7"
              required
              value={form.maxSeats}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="pricePerSeat">Contributo por lugar (€) *</label>
            <input
              id="pricePerSeat"
              name="pricePerSeat"
              type="number"
              min="0"
              max="50"
              step="0.10"
              required
              value={form.pricePerSeat}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="distanceKm">Distância aproximada (km)</label>
            <input
              id="distanceKm"
              name="distanceKm"
              type="number"
              min="1"
              max="300"
              value={form.distanceKm}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="vehicle">Viatura</label>
            <input
              id="vehicle"
              name="vehicle"
              type="text"
              value={form.vehicle}
              onChange={handleChange}
              placeholder="Ex.: Renault Clio (Gasolina)"
            />
          </div>

          <div className="field-group">
            <label htmlFor="meetingPoint">Ponto de encontro</label>
            <input
              id="meetingPoint"
              name="meetingPoint"
              type="text"
              value={form.meetingPoint}
              onChange={handleChange}
              placeholder="Ex.: Entrada do metro / Parque sul"
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="notes">Notas adicionais</label>
          <textarea
            id="notes"
            name="notes"
            rows="3"
            value={form.notes}
            onChange={handleChange}
            placeholder="Ex.: Tolerância de 5 minutos, espaço para mochila..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'A publicar...' : 'Publicar viagem'}
          </button>
          <Link to="/" className="btn btn-outline">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
