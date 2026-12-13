export type GymExercise = {
  id: string
  name: string
  muscle: string
  kilos: string
}

export type GymDay = {
  id: string
  title: string
  focus: string
  image: string
  exercises: GymExercise[]
}

export type GymMuscleImage = {
  id: string
  src: string
  label: string
}

export const GYM_PLAN_STORAGE_KEY = 'luis-shelo-gym-plan'
const LEGACY_WEIGHTS_STORAGE_KEY = 'luis-shelo-gym-weights'

export const GYM_MUSCLE_IMAGES: GymMuscleImage[] = [
  {
    id: 'piernas-abs',
    src: '/images/gym/dia-1-piernas-abs.png',
    label: 'Piernas y abdomen',
  },
  {
    id: 'pecho-hombros-brazos',
    src: '/images/gym/dia-2-pecho-hombros-brazos.png',
    label: 'Pecho, hombros y brazos',
  },
  {
    id: 'piernas-abs-espalda',
    src: '/images/gym/dia-3-piernas-abs-espalda.png',
    label: 'Piernas, abdomen y espalda',
  },
]

const allowedImages = new Set(GYM_MUSCLE_IMAGES.map((image) => image.src))

export const createId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export const createGymExercise = (): GymExercise => ({
  id: createId(),
  name: '',
  muscle: '',
  kilos: '',
})

export const createGymDay = (): GymDay => ({
  id: createId(),
  title: '',
  focus: '',
  image: '',
  exercises: [],
})

const normalizeKilos = (kilos: string): string => {
  const trimmed = kilos.trim()
  const withUnit = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*kg$/i)
  return withUnit ? withUnit[1] : trimmed
}

export const formatKilos = (kilos: string): string => {
  const trimmed = normalizeKilos(kilos)
  if (!trimmed) return ''
  if (/^\d+([.,]\d+)?$/.test(trimmed)) return `${trimmed} kg`
  return trimmed
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isGymExercise = (value: unknown): value is GymExercise => {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.muscle === 'string' &&
    typeof value.kilos === 'string'
  )
}

const isGymDay = (value: unknown): value is GymDay => {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string') return false
  if (typeof value.title !== 'string') return false
  if (typeof value.focus !== 'string') return false
  if (typeof value.image !== 'string') return false
  if (!Array.isArray(value.exercises) || !value.exercises.every(isGymExercise)) return false
  return allowedImages.has(value.image) || value.image === ''
}

const loadLegacyWeights = (): Record<string, string> => {
  try {
    const saved = localStorage.getItem(LEGACY_WEIGHTS_STORAGE_KEY)
    if (!saved) return {}
    const parsed: unknown = JSON.parse(saved)
    if (!isRecord(parsed)) return {}

    const weights: Record<string, string> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') weights[key] = value
    }
    return weights
  } catch {
    return {}
  }
}

const exercise = (
  id: string,
  name: string,
  muscle: string,
  kilos: string,
  legacyDayId: number,
  legacyGroup: string,
  weights: Record<string, string>,
): GymExercise => ({
  id,
  name,
  muscle,
  kilos: normalizeKilos(weights[`${legacyDayId}|${legacyGroup}|${name}|weight`] ?? kilos),
})

const buildDefaultDays = (weights: Record<string, string>): GymDay[] => {
  const legs = (dayId: number): GymExercise[] => [
    exercise('d' + dayId + '-prensa-pierna', 'Prensa pierna', 'Cuádriceps', '160', dayId, 'Piernas', weights),
    exercise('d' + dayId + '-leg-extension', 'Leg extensión (cuádriceps)', 'Cuádriceps', '36', dayId, 'Piernas', weights),
    exercise('d' + dayId + '-seated-leg-curl', 'Seated leg curl (isquio)', 'Isquios', '27', dayId, 'Piernas', weights),
    exercise('d' + dayId + '-prone-leg-curl', 'Prone leg curl (isquio)', 'Isquios', '50', dayId, 'Piernas', weights),
    exercise('d' + dayId + '-aductor', 'Aductor', 'Aductores', '72', dayId, 'Piernas', weights),
    exercise('d' + dayId + '-abductor', 'Abductor', 'Abductores', '72', dayId, 'Piernas', weights),
  ]

  return [
    {
      id: '1',
      title: 'Martes',
      focus: 'Piernas · Abs',
      image: '/images/gym/dia-1-piernas-abs.png',
      exercises: [
        ...legs(1),
        exercise('d1-crunch', 'Crunch', 'Abdomen', '50', 1, 'Abdomen', weights),
      ],
    },
    {
      id: '2',
      title: 'Miércoles',
      focus: 'Pecho · Hombros · Brazos',
      image: '/images/gym/dia-2-pecho-hombros-brazos.png',
      exercises: [
        exercise('d2-prensa-pecho', 'Prensa pecho máquina', 'Pectorales', '50', 2, 'Pecho', weights),
        exercise('d2-press-banca', 'Press banca con mancuerna', 'Pectorales', '14', 2, 'Pecho', weights),
        exercise('d2-prensa-hombro', 'Prensa hombro', 'Deltoides', '41', 2, 'Hombros', weights),
        exercise('d2-apertura-polea', 'Deltoides apertura polea', 'Deltoides', '59', 2, 'Hombros', weights),
        exercise('d2-polea-unilateral', 'Polea unilateral', 'Deltoides', '5', 2, 'Hombros', weights),
        exercise('d2-curl-maquina', 'Curl máquina', 'Bíceps', '41', 2, 'Brazos', weights),
        exercise('d2-triceps-polea', 'Tríceps polea', 'Tríceps', '21', 2, 'Brazos', weights),
        exercise('d2-curl-martillo', 'Curl martillo', 'Bíceps', '18', 2, 'Brazos', weights),
      ],
    },
    {
      id: '3',
      title: 'Domingo',
      focus: 'Piernas · Abs · Espalda',
      image: '/images/gym/dia-3-piernas-abs-espalda.png',
      exercises: [
        ...legs(3),
        exercise('d3-crunch', 'Crunch', 'Abdomen', '50', 3, 'Abdomen', weights),
        exercise('d3-remo', 'Remo máquina', 'Dorsales', '50', 3, 'Espalda', weights),
        exercise('d3-lat-pulldown', 'Lat pulldown máquina', 'Dorsales', '50', 3, 'Espalda', weights),
      ],
    },
  ]
}

export const defaultGymDays = (): GymDay[] => buildDefaultDays({})

export const loadGymPlan = (): GymDay[] => {
  try {
    const saved = localStorage.getItem(GYM_PLAN_STORAGE_KEY)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.every(isGymDay)) {
        return parsed.map((day) => ({
          ...day,
          exercises: day.exercises.map((item) => ({
            ...item,
            kilos: normalizeKilos(item.kilos),
          })),
        }))
      }
    }
  } catch {
    // El valor guardado no es un plan válido: se usa la rutina original.
  }

  return buildDefaultDays(loadLegacyWeights())
}

export const saveGymPlan = (days: GymDay[]): void => {
  localStorage.setItem(GYM_PLAN_STORAGE_KEY, JSON.stringify(days))
}
