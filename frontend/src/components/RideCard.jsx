import { Link } from 'react-router-dom';
import SeatBadge from './SeatBadge';

export function formatDepartureDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('pt-PT', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function RideCard({ ride }) {
  return (
    <article className="ride-card">
      <div className="ride-card__top">
        <SeatBadge availableSeats={ride.availableSeats} maxSeats={ride.maxSeats} />
        <span className="ride-price">{Number(ride.pricePerSeat).toFixed(2)} € / lugar</span>
      </div>

      <h2 className="ride-card__route">
        <span>{ride.origin}</span>
        <span className="route-arrow" aria-hidden="true">
          →
        </span>
        <span>{ride.destination}</span>
      </h2>

      <dl className="ride-meta">
        <div>
          <dt>Partida</dt>
          <dd>{formatDepartureDate(ride.departureTime)}</dd>
        </div>
        <div>
          <dt>Condutor</dt>
          <dd>{ride.ownerName}</dd>
        </div>
        <div>
          <dt>Viatura</dt>
          <dd>{ride.vehicle}</dd>
        </div>
      </dl>

      <div className="ride-card__footer">
        <span className="ride-distance">~{ride.distanceKm} km</span>
        <Link to={`/viagens/${ride.id}`} className="btn btn-secondary btn-sm">
          Ver detalhe
        </Link>
      </div>
    </article>
  );
}
