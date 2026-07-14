import { Link } from 'react-router-dom';
import styles from './ApiKeyNotice.module.css';

// Se muestra en cualquier página que necesite hablar con TMDB si el
// usuario todavía no ha configurado su clave. Un solo componente para no
// repetir el mismo mensaje en Home, Search y Recomendaciones.
export function ApiKeyNotice() {
  return (
    <div className={styles.notice}>
      <p>
        Para buscar y descubrir títulos necesitas configurar tu clave de TMDB en{' '}
        <Link to="/ajustes">Ajustes</Link>. Es gratuita y tarda un minuto.
      </p>
    </div>
  );
}
