import { NavLink } from 'react-router-dom';
import styles from './Header.module.css';

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/buscar', label: 'Buscar' },
  { to: '/biblioteca', label: 'Mi biblioteca' },
  { to: '/rankings', label: 'Rankings' },
  { to: '/recomendaciones', label: 'Recomendaciones' },
  { to: '/ajustes', label: 'Ajustes' },
];

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.sprockets} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <NavLink to="/" className={styles.logo}>
          Cine<span className={styles.logoAccent}>Log</span>
        </NavLink>
        <nav className={styles.nav}>
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
