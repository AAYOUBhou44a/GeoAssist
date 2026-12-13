import { Component } from 'react';

export default class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="page-state">
          <h1>La page n’a pas pu être affichée</h1>
          <p>
            Une erreur de rendu est survenue. Rechargez la page ou revenez à
            l’accueil.
          </p>
          <button className="primary" onClick={() => window.location.reload()}>
            Recharger
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
