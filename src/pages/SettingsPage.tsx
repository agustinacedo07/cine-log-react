import { useState, type FormEvent } from 'react';
import { hasApiKey, saveApiKey } from '../api/tmdb';
import { Button } from '../components/common/Button';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(hasApiKey());

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saveApiKey(key);
    setSaved(true);
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Ajustes</h1>
      <p className={styles.lead}>
        CineLog usa la API de{' '}
        <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">
          TMDB
        </a>{' '}
        para buscar películas y series. Crea una cuenta gratuita, genera una "API key (v3 auth)" y
        pégala aquí. Se guarda solo en tu navegador (localStorage), nunca sale de tu equipo.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor="api-key">
          API key de TMDB
        </label>
        <input
          id="api-key"
          className={styles.input}
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Pega aquí tu clave"
        />
        <Button type="submit">Guardar</Button>
      </form>

      {saved && <p className={styles.status}>✓ Hay una clave guardada en este navegador.</p>}
    </div>
  );
}
