// Funcionalidade em JavaScript puro (sem framework): validação + cálculo de poupança no DOM
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('savings-form');
  const errorBox = document.getElementById('sim-error');
  const summaryEl = document.getElementById('sim-summary');
  const metricSolo = document.getElementById('metric-solo');
  const metricShared = document.getElementById('metric-shared');
  const metricMonthly = document.getElementById('metric-monthly');
  const metricCo2 = document.getElementById('metric-co2');

  if (!form) return;

  const COST_PER_KM = 0.14; // Média combustível/consumo em EUR por km
  const CO2_KG_PER_KM = 0.12; // Média 120 g CO2 por km

  function calculateAndRender() {
    const origin = form.origin.value.trim();
    const distance = Number(form.distance.value);
    const occupants = Number(form.occupants.value);
    const days = Number(form.days.value);

    const errors = [];
    if (origin.length < 2) {
      errors.push('Indica uma zona de partida válida (mínimo 2 caracteres).');
    }
    if (!Number.isFinite(distance) || distance < 1 || distance > 200) {
      errors.push('A distância de ida deve estar entre 1 e 200 km.');
    }
    if (!Number.isInteger(occupants) || occupants < 2 || occupants > 5) {
      errors.push('O total de ocupantes deve ser um número inteiro entre 2 e 5.');
    }
    if (!Number.isInteger(days) || days < 1 || days > 6) {
      errors.push('Os dias por semana devem estar entre 1 e 6.');
    }

    if (errors.length > 0) {
      errorBox.textContent = errors.join(' ');
      errorBox.hidden = false;
      return;
    }

    errorBox.hidden = true;
    errorBox.textContent = '';

    const weeklyKm = distance * 2 * days; // ida e volta
    const soloWeeklyCost = weeklyKm * COST_PER_KM;
    const sharedWeeklyCost = soloWeeklyCost / occupants;
    const monthlySavings = (soloWeeklyCost - sharedWeeklyCost) * 4;
    const carsSaved = occupants - 1;
    const monthlyCo2Saved = weeklyKm * carsSaved * CO2_KG_PER_KM * 4;

    summaryEl.textContent = `A partir de ${origin} (${distance} km por trajeto, ${days} dias/semana com ${occupants} ocupantes):`;
    metricSolo.textContent = `${soloWeeklyCost.toFixed(2)} €`;
    metricShared.textContent = `${sharedWeeklyCost.toFixed(2)} €`;
    metricMonthly.textContent = `${monthlySavings.toFixed(2)} €`;
    metricCo2.textContent = `${monthlyCo2Saved.toFixed(1)} kg CO₂`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    calculateAndRender();
  });

  // Cálculo inicial com os valores pré-preenchidos
  calculateAndRender();
});
