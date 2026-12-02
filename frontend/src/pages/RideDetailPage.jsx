import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SeatBadge from '../components/SeatBadge';
import StatusBanner from '../components/StatusBanner';
import { formatDepartureDate } from '../components/RideCard';
import { useAuth } from '../context/AuthContext';
import {
  cancelParticipation,
  deleteRide,
  fetchRideById,
  participateInRide,
} from '../services/api';

export default function RideDetailPage({ onModeChange }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadRide = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchRideById(id);
      setRide(result.ride);
      onModeChange?.(result.mode);
    } catch (err) {
      setError(err.message || 'Erro ao carregar os detalhes da viagem.');
    } finally {
      setLoading(false);
    }
  }, [id, onModeChange]);

  useEffect(() => {
    loadRide();
  }, [loadRide]);

  if (loading) {
    return (
      <StatusBanner
        type="loading"
        title="A carregar detalhe da viagem..."
        message="A obter informações completas junto da API."
      />
    );
  }

  if (error || !ride) {
    return (
      <StatusBanner
        type="error"
        title="Viagem indisponível"
        message={error || 'Não encontrámos esta viagem.'}
        action={
          <Link to="/" className="btn btn-secondary btn-sm">
            Voltar à listagem
          </Link>
        }
      />
    );
  }

  const isOwner = Boolean(user && ride.ownerId === user.id);
  const isPassenger = Boolean(user && ride.passengers?.some((p) => p.userId === user.id));

  async function handleReserve() {
    setSubmitting(true);
    setActionError('');
    setActionSuccess('');
    try {
      const updated = await participateInRide(ride.id);
      setRide(updated);
      setActionSuccess('Lugar reservado com sucesso nesta viagem.');
    } catch (err) {
      setActionError(err.message || 'Não foi possível concluir a reserva.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelSeat() {
    setSubmitting(true);
    setActionError('');
    setActionSuccess('');
    try {
      const updated = await cancelParticipation(ride.id);
      setRide(updated);
      setActionSuccess('A tua reserva foi cancelada e o lugar voltou a ficar disponível.');
    } catch (err) {
      setActionError(err.message || 'Não foi possível cancelar a reserva.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteRide() {
    if (!window.confirm('Tens a certeza que pretendes eliminar esta viagem?')) return;
    setSubmitting(true);
    setActionError('');
    try {
      await deleteRide(ride.id);
      navigate('/', { replace: true });
    } catch (err) {
      setActionError(err.message || 'Não foi possível eliminar a viagem.');
      setSubmitting(false);
    }
  }

  return (
    <div className="page-stack">
      <nav aria-label="Voltar">
        <Link to="/" className="back-link">
          ← Voltar à listagem de viagens
        </Link>
      </nav>

      <article className="detail-card">
        <header className="detail-card__header">
          <div>
            <SeatBadge availableSeats={ride.availableSeats} maxSeats={ride.maxSeats} />
            <h1>
              {ride.origin} → {ride.destination}
            </h1>
            <p className="detail-subtitle">Partida: {formatDepartureDate(ride.departureTime)}</p>
          </div>
          <div className="detail-price-box">
            <span>Contributo por lugar</span>
            <strong>{Number(ride.pricePerSeat).toFixed(2)} €</strong>
          </div>
        </header>

        <div className="detail-grid">
          <section className="detail-section">
            <h2>Informação do trajeto</h2>
            <dl className="detail-list">
              <div>
                <dt>Ponto de encontro</dt>
                <dd>{ride.meetingPoint}</dd>
              </div>
              <div>
                <dt>Viatura</dt>
                <dd>{ride.vehicle}</dd>
              </div>
              <div>
                <dt>Distância estimada</dt>
                <dd>~{ride.distanceKm} km</dd>
              </div>
              <div>
                <dt>Notas do condutor</dt>
                <dd>{ride.notes || 'Sem observações adicionais.'}</dd>
              </div>
            </dl>
          </section>

          <section className="detail-section">
            <h2>Condutor e passageiros</h2>
            <dl className="detail-list">
              <div>
                <dt>Condutor</dt>
                <dd>{ride.ownerName}</dd>
              </div>
              <div>
                <dt>Contacto</dt>
                <dd>{ride.ownerPhone}</dd>
              </div>
              <div>
                <dt>Ocupação</dt>
                <dd>
                  {ride.occupiedSeats} / {ride.maxSeats} lugares reservados
                </dd>
              </div>
            </dl>

            <h3>Passageiros confirmados</h3>
            {ride.passengers && ride.passengers.length > 0 ? (
              <ul className="passenger-list">
                {ride.passengers.map((passenger) => (
                  <li key={passenger.userId}>{passenger.name}</li>
                ))}
              </ul>
            ) : (
              <p className="muted-text">Ainda não existem passageiros reservados.</p>
            )}
          </section>
        </div>

        {actionError && (
          <div className="inline-alert inline-alert--error" role="alert">
            {actionError}
          </div>
        )}
        {actionSuccess && (
          <div className="inline-alert inline-alert--success" role="status">
            {actionSuccess}
          </div>
        )}

        <footer className="detail-actions">
          {!isAuthenticated && (
            <Link to="/entrar" className="btn btn-primary">
              Inicia sessão para reservar lugar
            </Link>
          )}

          {isAuthenticated && !isOwner && !isPassenger && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={submitting || ride.availableSeats <= 0}
              onClick={handleReserve}
            >
              {submitting
                ? 'A reservar...'
                : ride.availableSeats > 0
                  ? 'Reservar lugar nesta viagem'
                  : 'Viagem lotada'}
            </button>
          )}

          {isAuthenticated && isPassenger && (
            <button
              type="button"
              className="btn btn-outline"
              disabled={submitting}
              onClick={handleCancelSeat}
            >
              {submitting ? 'A cancelar...' : 'Cancelar a minha reserva'}
            </button>
          )}

          {isAuthenticated && isOwner && (
            <button
              type="button"
              className="btn btn-danger"
              disabled={submitting}
              onClick={handleDeleteRide}
            >
              {submitting ? 'A eliminar...' : 'Eliminar viagem'}
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}
