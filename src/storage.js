import { PLANTS } from './bloom.js'

export const LEGACY_GOALS_STORAGE_KEY = 'bloom:goals:v1'
export const DATA_STORAGE_KEY = 'bloom:data'
export const SESSION_STORAGE_KEY = 'bloom:session'
export const DATA_SCHEMA_VERSION = 1
export const SESSION_SCHEMA_VERSION = 1

const PLANT_IDS = new Set(PLANTS.map((plant) => plant.id))

function getBrowserStorage() {
  if (typeof window === 'undefined') return null

  try {
    return window.localStorage
  } catch {
    return null
  }
}

function warning(message) {
  return `${message} Изменения в этой вкладке продолжат работать, но могут исчезнуть после перезагрузки.`
}

function normalizeOptionalDate(value, fieldName) {
  if (value === undefined || value === null) return null

  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new Error(`Некорректное поле ${fieldName}`)
  }

  return value
}

function normalizeRequiredDate(value, fieldName) {
  const date = normalizeOptionalDate(value, fieldName)

  if (!date) throw new Error(`Отсутствует поле ${fieldName}`)
  return date
}

function normalizeTask(task) {
  if (!task || typeof task !== 'object' || Array.isArray(task)) {
    throw new Error('Некорректная задача')
  }

  if (typeof task.id !== 'string' || typeof task.title !== 'string') {
    throw new Error('В задаче отсутствуют обязательные поля')
  }

  const completed = task.completed === true

  return {
    ...task,
    id: task.id,
    title: task.title,
    completed,
    completedAt: completed
      ? normalizeOptionalDate(task.completedAt, 'completedAt')
      : null,
  }
}

function normalizeGoal(goal) {
  if (!goal || typeof goal !== 'object' || Array.isArray(goal)) {
    throw new Error('Некорректная цель')
  }

  if (
    typeof goal.id !== 'string'
    || typeof goal.title !== 'string'
    || !PLANT_IDS.has(goal.plantId)
    || !Array.isArray(goal.tasks)
  ) {
    throw new Error('В цели отсутствуют обязательные поля')
  }

  return {
    ...goal,
    id: goal.id,
    title: goal.title,
    plantId: goal.plantId,
    createdAt: normalizeOptionalDate(goal.createdAt, 'createdAt'),
    tasks: goal.tasks.map(normalizeTask),
  }
}

function normalizeGoals(goals) {
  if (!Array.isArray(goals)) {
    throw new Error('Список целей имеет неверный формат')
  }

  return goals.map(normalizeGoal)
}

function normalizeUser(user) {
  if (!user || typeof user !== 'object' || Array.isArray(user)) {
    throw new Error('Некорректный профиль')
  }

  if (
    typeof user.id !== 'string'
    || typeof user.displayName !== 'string'
    || typeof user.normalizedName !== 'string'
    || !Array.isArray(user.goals)
  ) {
    throw new Error('В профиле отсутствуют обязательные поля')
  }

  return {
    ...user,
    id: user.id,
    displayName: user.displayName,
    normalizedName: user.normalizedName,
    createdAt: normalizeRequiredDate(user.createdAt, 'createdAt'),
    lastLoginAt: normalizeRequiredDate(user.lastLoginAt, 'lastLoginAt'),
    goals: normalizeGoals(user.goals),
  }
}

export function createEmptyAppData() {
  return {
    schemaVersion: DATA_SCHEMA_VERSION,
    users: [],
    migrations: {},
  }
}

export function parseAppData(rawValue) {
  if (rawValue === null) {
    return { data: createEmptyAppData(), canPersist: true, warning: null }
  }

  let parsed

  try {
    parsed = JSON.parse(rawValue)
  } catch {
    return {
      data: createEmptyAppData(),
      canPersist: false,
      warning: 'Данные локальных профилей повреждены. Ключ bloom:data оставлен без изменений.',
    }
  }

  try {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Неверная структура данных')
    }

    if (parsed.schemaVersion !== DATA_SCHEMA_VERSION) {
      return {
        data: createEmptyAppData(),
        canPersist: false,
        warning: `Версия bloom:data (${String(parsed.schemaVersion)}) не поддерживается. Существующая запись не перезаписана.`,
      }
    }

    if (!Array.isArray(parsed.users)) {
      throw new Error('Отсутствует список пользователей')
    }

    return {
      data: {
        ...parsed,
        schemaVersion: DATA_SCHEMA_VERSION,
        users: parsed.users.map(normalizeUser),
        migrations: parsed.migrations && typeof parsed.migrations === 'object'
          ? parsed.migrations
          : {},
      },
      canPersist: true,
      warning: null,
    }
  } catch {
    return {
      data: createEmptyAppData(),
      canPersist: false,
      warning: 'Данные локальных профилей имеют неверную структуру. Ключ bloom:data оставлен без изменений.',
    }
  }
}

export function loadAppData(storage = getBrowserStorage()) {
  if (!storage) {
    return {
      data: createEmptyAppData(),
      canPersist: false,
      warning: warning('Локальное хранилище браузера недоступно.'),
    }
  }

  try {
    return parseAppData(storage.getItem(DATA_STORAGE_KEY))
  } catch {
    return {
      data: createEmptyAppData(),
      canPersist: false,
      warning: warning('Браузер запретил чтение локальных профилей.'),
    }
  }
}

export function saveAppData(data, storage = getBrowserStorage()) {
  if (!storage) {
    return { ok: false, warning: warning('Локальное хранилище браузера недоступно.') }
  }

  try {
    storage.setItem(DATA_STORAGE_KEY, JSON.stringify(data))
    return { ok: true, warning: null }
  } catch {
    return {
      ok: false,
      warning: warning('Не удалось записать локальные профили: хранилище недоступно или переполнено.'),
    }
  }
}

export function parseLegacyGoals(rawValue) {
  if (rawValue === null) {
    return { exists: false, goals: [], canImport: false, warning: null }
  }

  let parsed

  try {
    parsed = JSON.parse(rawValue)
  } catch {
    return {
      exists: true,
      goals: [],
      canImport: false,
      warning: 'Старый сад в bloom:goals:v1 повреждён и не был изменён или импортирован.',
    }
  }

  try {
    const goals = Array.isArray(parsed)
      ? normalizeGoals(parsed)
      : parsed?.schemaVersion === 1
        ? normalizeGoals(parsed.goals)
        : null

    if (!goals) {
      return {
        exists: true,
        goals: [],
        canImport: false,
        warning: `Версия старого сада (${String(parsed?.schemaVersion)}) не поддерживается. Ключ bloom:goals:v1 сохранён без изменений.`,
      }
    }

    return { exists: true, goals, canImport: true, warning: null }
  } catch {
    return {
      exists: true,
      goals: [],
      canImport: false,
      warning: 'Старый сад имеет неверную структуру и не был изменён или импортирован.',
    }
  }
}

export function loadLegacyGoals(storage = getBrowserStorage()) {
  if (!storage) {
    return { exists: false, goals: [], canImport: false, warning: null }
  }

  try {
    return parseLegacyGoals(storage.getItem(LEGACY_GOALS_STORAGE_KEY))
  } catch {
    return {
      exists: true,
      goals: [],
      canImport: false,
      warning: 'Не удалось прочитать старый сад. Исходный ключ bloom:goals:v1 не изменён.',
    }
  }
}

export function loadSession(data, storage = getBrowserStorage()) {
  if (!storage) return { activeUserId: null, warning: null }

  let rawValue

  try {
    rawValue = storage.getItem(SESSION_STORAGE_KEY)
  } catch {
    return { activeUserId: null, warning: 'Не удалось восстановить локальную сессию. Войдите снова.' }
  }

  if (rawValue === null) return { activeUserId: null, warning: null }

  try {
    const session = JSON.parse(rawValue)

    if (
      !session
      || session.schemaVersion !== SESSION_SCHEMA_VERSION
      || typeof session.activeUserId !== 'string'
      || !data.users.some((user) => user.id === session.activeUserId)
    ) {
      return { activeUserId: null, warning: 'Локальная сессия недействительна. Войдите снова; данные профилей сохранены.' }
    }

    return { activeUserId: session.activeUserId, warning: null }
  } catch {
    return { activeUserId: null, warning: 'Локальная сессия повреждена. Войдите снова; данные профилей сохранены.' }
  }
}

export function saveSession(activeUserId, storage = getBrowserStorage()) {
  if (!storage) return { ok: false, warning: warning('Локальная сессия не может быть сохранена.') }

  try {
    storage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      schemaVersion: SESSION_SCHEMA_VERSION,
      activeUserId,
      startedAt: new Date().toISOString(),
    }))
    return { ok: true, warning: null }
  } catch {
    return { ok: false, warning: warning('Не удалось сохранить локальную сессию.') }
  }
}

export function clearSession(storage = getBrowserStorage()) {
  if (!storage) return { ok: false, warning: 'Не удалось закрыть сохранённую сессию.' }

  try {
    storage.removeItem(SESSION_STORAGE_KEY)
    return { ok: true, warning: null }
  } catch {
    return { ok: false, warning: 'Не удалось удалить локальную сессию. После перезагрузки вход может восстановиться.' }
  }
}

export function countGoalsAndTasks(goals) {
  return {
    goalCount: goals.length,
    taskCount: goals.reduce((total, goal) => total + goal.tasks.length, 0),
  }
}
