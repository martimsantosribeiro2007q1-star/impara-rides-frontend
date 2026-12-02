export default function RideFilters({
  searchTerm,
  onSearchChange,
  onlyAvailable,
  onOnlyAvailableChange,
  onClear,
}) {
  return (
    <section className="filters-bar" aria-label="Filtrar viagens">
      <div className="field-group field-group--grow">
        <label htmlFor="ride-search">Pesquisar por origem, destino, condutor ou viatura</label>
        <input
          id="ride-search"
          type="search"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Ex.: Porto, Matosinhos, Maia, elétrico..."
        />
      </div>

      <label className="checkbox-inline" htmlFor="only-available">
        <input
          id="only-available"
          type="checkbox"
          checked={onlyAvailable}
          onChange={(e) => onOnlyAvailableChange(e.target.checked)}
        />
        <span>Só com lugares livres</span>
      </label>

      {(searchTerm || onlyAvailable) && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </section>
  );
}
