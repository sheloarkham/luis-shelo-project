import { useEffect, useState } from 'react'
import {
  GYM_MUSCLE_IMAGES,
  GYM_PLAN_STORAGE_KEY,
  createGymDay,
  createGymExercise,
  defaultGymDays,
  formatKilos,
  loadGymPlan,
  saveGymPlan,
} from '../data/gymPlan'
import PageHeader from '../components/PageHeader'
import GymExerciseGuide from '../components/GymExerciseGuide'
import './shared-page.css'
import './Gym.css'

const Gym = () => {
  const [days, setDays] = useState(loadGymPlan)
  const [isLoaded, setIsLoaded] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    saveGymPlan(days)
  }, [days, isLoaded])

  const updateDay = (dayId, patch) => {
    setDays((prev) => prev.map((day) => (day.id === dayId ? { ...day, ...patch } : day)))
  }

  const updateExercise = (dayId, exerciseId, patch) => {
    setDays((prev) =>
      prev.map((day) =>
        day.id !== dayId
          ? day
          : {
              ...day,
              exercises: day.exercises.map((exercise) =>
                exercise.id === exerciseId ? { ...exercise, ...patch } : exercise,
              ),
            },
      ),
    )
  }

  const addDay = () => {
    setEditing(true)
    setDays((prev) => [...prev, createGymDay()])
  }

  const removeDay = (day) => {
    const label = day.title.trim() || 'sin título'
    if (!window.confirm(`¿Eliminar el día "${label}" y sus ejercicios?`)) return
    setDays((prev) => prev.filter((item) => item.id !== day.id))
  }

  const addExercise = (dayId) => {
    setDays((prev) =>
      prev.map((day) =>
        day.id === dayId ? { ...day, exercises: [...day.exercises, createGymExercise()] } : day,
      ),
    )
  }

  const removeExercise = (dayId, exerciseId) => {
    setDays((prev) =>
      prev.map((day) =>
        day.id === dayId
          ? { ...day, exercises: day.exercises.filter((exercise) => exercise.id !== exerciseId) }
          : day,
      ),
    )
  }

  const resetPlan = () => {
    if (!window.confirm('¿Restaurar la rutina original del gym?')) return
    localStorage.removeItem(GYM_PLAN_STORAGE_KEY)
    setDays(defaultGymDays())
  }

  return (
    <div className="page-container gym-container">
      <div className="content">
        <PageHeader
          title="Gym"
          className="page-header--solo"
          hint={
            editing
              ? 'Cambia el título, elige una imagen del proyecto y agrega o quita ejercicios. Se guarda solo.'
              : 'Pulsa Editar rutina para cambiar días y ejercicios.'
          }
        />

        <div className="gym-toolbar">
          <button type="button" className="gym-reset-btn" onClick={() => setEditing((open) => !open)}>
            {editing ? 'Listo' : 'Editar rutina'}
          </button>
          {editing && (
            <>
              <button type="button" className="gym-reset-btn" onClick={addDay}>
                Agregar día
              </button>
              <button type="button" className="gym-reset-btn" onClick={resetPlan}>
                Restaurar rutina
              </button>
            </>
          )}
        </div>

        <section className="gym-days-grid" aria-label="Días de entrenamiento">
          {days.length === 0 && (
            <p className="gym-empty">No hay días. En Editar rutina puedes agregar uno.</p>
          )}

          {days.map((day, index) => (
            <article
              key={day.id}
              className={`gym-day-card${editing ? ' gym-day-card--editing' : ''}`}
            >
              <span className="gym-day-number">Día {index + 1}</span>

              {editing ? (
                <div className="gym-day-fields">
                  <label className="gym-field">
                    <span>Título</span>
                    <input
                      type="text"
                      className="gym-weight-input gym-weight-input--wide"
                      value={day.title}
                      placeholder="Martes"
                      onChange={(event) => updateDay(day.id, { title: event.target.value })}
                    />
                  </label>
                  <label className="gym-field">
                    <span>Enfoque</span>
                    <input
                      type="text"
                      className="gym-weight-input gym-weight-input--wide"
                      value={day.focus}
                      placeholder="Piernas · Abs"
                      onChange={(event) => updateDay(day.id, { focus: event.target.value })}
                    />
                  </label>
                </div>
              ) : (
                <>
                  <h2 className="gym-day-label">{day.title.trim() || 'Sin título'}</h2>
                  {day.focus.trim() && <p className="gym-day-focus">{day.focus}</p>}
                </>
              )}

              {editing ? (
                <div className="gym-image-picker" role="group" aria-label="Imagen del día">
                  {GYM_MUSCLE_IMAGES.map((image) => (
                    <button
                      key={image.id}
                      type="button"
                      className={`gym-image-option${day.image === image.src ? ' gym-image-option--active' : ''}`}
                      onClick={() => updateDay(day.id, { image: image.src })}
                      aria-label={image.label}
                    >
                      <img src={image.src} alt="" />
                      <span>{image.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`gym-text-btn gym-image-clear${day.image === '' ? ' gym-image-clear--active' : ''}`}
                    onClick={() => updateDay(day.id, { image: '' })}
                  >
                    Sin imagen
                  </button>
                </div>
              ) : (
                day.image && (
                  <figure className="gym-muscle-diagram">
                    <img src={day.image} alt={day.focus || day.title || 'Músculos del día'} loading="lazy" />
                    <figcaption>Músculos que trabajas este día</figcaption>
                  </figure>
                )
              )}

              <div className="gym-day-groups">
                {editing ? (
                  <ul className="gym-exercise-list">
                    {day.exercises.map((exercise) => (
                      <li key={exercise.id} className="gym-exercise-edit">
                        <input
                          type="text"
                          className="gym-weight-input gym-weight-input--wide"
                          value={exercise.name}
                          placeholder="Nombre"
                          aria-label="Nombre del ejercicio"
                          onChange={(event) =>
                            updateExercise(day.id, exercise.id, { name: event.target.value })
                          }
                        />
                        <input
                          type="text"
                          className="gym-weight-input gym-weight-input--wide"
                          value={exercise.muscle}
                          placeholder="Músculo"
                          aria-label="Músculo que trabaja"
                          onChange={(event) =>
                            updateExercise(day.id, exercise.id, { muscle: event.target.value })
                          }
                        />
                        <input
                          type="text"
                          className="gym-weight-input"
                          value={exercise.kilos}
                          placeholder="Kilos"
                          aria-label="Kilos"
                          onChange={(event) =>
                            updateExercise(day.id, exercise.id, { kilos: event.target.value })
                          }
                        />
                        <button
                          type="button"
                          className="gym-text-btn"
                          onClick={() => removeExercise(day.id, exercise.id)}
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="gym-exercise-list">
                    {day.exercises.map((exercise) => (
                      <li key={exercise.id} className="gym-exercise-item">
                        <span className="gym-exercise-name">{exercise.name || 'Sin nombre'}</span>
                        {exercise.muscle && (
                          <span className="gym-exercise-muscle">{exercise.muscle}</span>
                        )}
                        {exercise.kilos && (
                          <span className="gym-exercise-weight">{formatKilos(exercise.kilos)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {editing && (
                  <div className="gym-day-actions">
                    <button type="button" className="gym-text-btn" onClick={() => addExercise(day.id)}>
                      Agregar ejercicio
                    </button>
                    <button type="button" className="gym-text-btn gym-text-btn--danger" onClick={() => removeDay(day)}>
                      Eliminar día
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <GymExerciseGuide />
      </div>
    </div>
  )
}

export default Gym
