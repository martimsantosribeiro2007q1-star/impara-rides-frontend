export default function SeatBadge({ availableSeats, maxSeats }) {
  const isFull = availableSeats <= 0;
  return (
    <span className={`seat-badge ${isFull ? 'seat-badge--full' : 'seat-badge--open'}`}>
      {isFull
        ? 'Lotada'
        : `${availableSeats} ${availableSeats === 1 ? 'lugar livre' : 'lugares livres'} / ${maxSeats}`}
    </span>
  );
}
