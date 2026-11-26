import { useEffect, useState } from 'react';
import './App.css';

export default function App() {
  const [tareas, setTareas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [estado, setEstado] = useState('Cargando tareas...');
  const [guardando, setGuardando] = useState(false);
  const cargando = estado === 'Cargando tareas...';

  useEffect(() => {
    fetch('/api/tareas')
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error();
        return respuesta.json();
      })
      .then((datos) => {
        setTareas(datos);
        setEstado('');
      })
      .catch(() => setEstado('No se pudo cargar la lista.'));
  }, []);

  async function agregar(evento) {
    evento.preventDefault();
    if (!titulo.trim() || guardando || cargando) return;

    setGuardando(true);
    try {
      const respuesta = await fetch('/api/tareas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: titulo.trim() }),
      });

      if (!respuesta.ok) throw new Error();

      const nueva = await respuesta.json();
      setTareas((actuales) => [...actuales, nueva]);
      setTitulo('');
      setEstado('Tarea agregada.');
    } catch {
      setEstado('No se pudo guardar la tarea.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="contenedor">
      <section className="tarjeta">
        <h1>Mis tareas</h1>
        <p className="subtitulo">Tus tareas quedan guardadas en MySQL.</p>

        <form onSubmit={agregar}>
          <label htmlFor="titulo">Nueva tarea</label>
          <div className="fila">
            <input
              id="titulo"
              value={titulo}
              required
              maxLength={80}
              disabled={guardando || cargando}
              placeholder="Escribe una tarea"
              onChange={(evento) => setTitulo(evento.target.value)}
            />
            <button disabled={cargando || guardando || !titulo.trim()}>
              {guardando ? 'Guardando…' : 'Agregar'}
            </button>
          </div>
        </form>

        <p className="estado" role="status">{estado || ' '}</p>
        <h2>Lista <span>{tareas.length}</span></h2>

        {tareas.length > 0 ? (
          <ul>
            {tareas.map((tarea) => (
              <li key={tarea.id}>{tarea.titulo}</li>
            ))}
          </ul>
        ) : (
          <p className="vacia">
            {cargando ? 'Cargando tareas…' : 'Todavía no hay tareas.'}
          </p>
        )}
      </section>
    </main>
  );
}