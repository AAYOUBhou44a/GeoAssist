import { useState } from 'react';
import { statistiqueService } from '../../services/api';
import { ErrorMessage, Empty } from '../../components/Feedback';
import { PageTitle } from './ClientDashboard';
export default function Statistics() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const load = async (e) => {
    e.preventDefault();
    try {
      const response = await statistiqueService.list(start, end);
      setItems(response.data || []);
    } catch (err) {
      setError(err);
    }
  };
  return (
    <>
      <PageTitle
        title="Statistiques par secteur"
        subtitle="Vos interventions uniquement. Les secteurs désactivés qui ont des interventions sur la période restent comptés."
      />
      <section className="panel">
        <form className="filters" onSubmit={load}>
          <label>
            Du
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label>
            Au
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
          <button className="primary">Actualiser</button>
        </form>
        <ErrorMessage error={error} />
        {items.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Secteur</th>
                  <th>Total</th>
                  <th>Terminées</th>
                  <th>Durée moyenne</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.secteur}>
                    <td>{item.secteur}</td>
                    <td>{item.total}</td>
                    <td>{item.terminees}</td>
                    <td>
                      {Number(item.dureeMoyenneMinutes || 0).toFixed(0)} min
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Lancez une recherche pour afficher les statistiques.</Empty>
        )}
      </section>
    </>
  );
}
