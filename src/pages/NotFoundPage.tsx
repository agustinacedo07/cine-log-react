import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';

export function NotFoundPage() {
  return (
    <div className="container" style={{ paddingBlock: '64px' }}>
      <EmptyState
        title="Página no encontrada"
        description="El fotograma que buscas no está en esta bobina."
        action={<Link to="/">Volver al inicio</Link>}
      />
    </div>
  );
}
