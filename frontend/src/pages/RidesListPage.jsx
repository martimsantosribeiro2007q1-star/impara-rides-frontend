import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RideCard from '../components/RideCard';
import RideFilters from '../components/RideFilters';
import StatusBanner from '../components/StatusBanner';
import { fetchRides } from '../services/api';

export default function RidesListPage({ onModeChange }) {
  const [rides, setRides] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRides = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchRides({ q: searchTerm, onlyAvailable });
      setRides(result.rides);
      onModeChange?.(result.mode);
    } catch (err) {
      setError(err.message || 'Erro ao carregar a listagem de viagens.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, onlyAvailable, onModeChange]);

  useEffect(() => {
    loadRides();
  }, [loadRides]);

  const totalSeatsFree = rides.reduce((sum, r) => sum + r.availableSeats, 0);

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div>
          <p className="eyebrow">Protótipo M3 · Programação Web (Front-End)</p>
          <h1>Viagens partilhadas no IPMAIA</h1>
          <p className="lead">
            Encontra boleia entre o Porto, Matosinhos, Gaia, Maia e o Campus do IPMAIA, partilha
            despesas e reduz emissões de CO₂.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/nova-viagem" className="btn btn-primary">
            + Publicar nova viagem
          </Link>
          <a href="./apresentacao.html" className="btn btn-outline">
            Ver página de apresentação
          </a>
        </div>
      </section>

      <section className="stats-strip" aria-label="Resumo rápido">
        <div className="stat-card">
          <strong>{rides.length}</strong>
          <span>Viagens listadas</span>
        </div>
        <div className="stat-card">
          <strong>{totalSeatsFree}</strong>
          <span>Lugares livres</span>
        </div>
        <div className="stat-card">
          <strong>~{(rides.reduce((s, r) => s + (r.distanceKm || 0), 0) * 0.12).toFixed(1)} kg</strong>
          <span>CO₂ potencialmente evitado</span>
        </div>
      </section>

      <RideFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onlyAvailable={onlyAvailable}
        onOnlyAvailableChange={setOnlyAvailable}
        onClear={() => {
          setSearchTerm('');
          setOnlyAvailable(false);
        }}
      />

      {loading && (
        <StatusBanner
          type="loading"
          title="A carregar viagens..."
          message="A consultar a API do IPMAIA Rides."
        />
      )}

      {!loading && error && (
        <StatusBanner
          type="error"
          title="Não foi possível carregar as viagens"
          message={error}
          onRetry={loadRides}
        />
      )}

      {!loading && !error && rides.length === 0 && (
        <StatusBanner
          type="empty"
          title="Sem viagens para os filtros escolhidos"
          message="Experimenta limpar a pesquisa ou publica a primeira viagem para este trajeto."
          action={
            <Link to="/nova-viagem" className="btn btn-primary btn-sm">
              Publicar viagem
            </Link>
          }
        />
      )}

      {!loading && !error && rides.length > 0 && (
        <section className="rides-grid" aria-label="Lista de viagens disponíveis">
          {rides.map((ride) => (
            <RideCard key={ride.id} ride={ride} />
          ))}
        </section>
      )}
    </div>
  );
}
