export function Loading() {
  return <div className="page-state">Chargement...</div>;
}
export function Empty({ children }) {
  return <div className="empty-state">{children}</div>;
}
export function ErrorMessage({ error }) {
  return error ? <div className="alert error">{error.message}</div> : null;
}
