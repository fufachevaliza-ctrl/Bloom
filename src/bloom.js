export const PLANTS = [
  { id: 'peony', name: 'Пион', color: '#b96f78', lightColor: '#e8b8bd' },
  { id: 'rose', name: 'Роза', color: '#9f4f57', lightColor: '#d9969d' },
  { id: 'iris', name: 'Ирис', color: '#706a9b', lightColor: '#b8b2d2' },
  { id: 'daisy', name: 'Ромашка', color: '#d7a93e', lightColor: '#f3e9bd' },
]

export const GROWTH_STAGES = {
  seed: { id: 'seed', name: 'Семя' },
  sprout: { id: 'sprout', name: 'Росток' },
  bud: { id: 'bud', name: 'Бутон' },
  bloom: { id: 'bloom', name: 'Цветение' },
}

export function calculateProgress(tasks) {
  if (tasks.length === 0) return 0

  const completedTasks = tasks.filter((task) => task.completed).length
  return (completedTasks / tasks.length) * 100
}

export function getGrowthStage(progress) {
  if (progress >= 100) return GROWTH_STAGES.bloom
  if (progress >= 50) return GROWTH_STAGES.bud
  if (progress >= 25) return GROWTH_STAGES.sprout
  return GROWTH_STAGES.seed
}

function createId() {
  return crypto.randomUUID()
}

export function cleanDisplayName(value) {
  return value.trim().replace(/\s+/g, ' ')
}

export function normalizeDisplayName(value) {
  return cleanDisplayName(value).toLowerCase()
}

export function createUser({ displayName, goals = [] }, loggedInAt = new Date().toISOString()) {
  const cleanName = cleanDisplayName(displayName)

  if (!cleanName) throw new Error('Введите имя')
  if (cleanName.length > 50) throw new Error('Имя должно быть не длиннее 50 символов')

  return {
    id: createId(),
    displayName: cleanName,
    normalizedName: normalizeDisplayName(cleanName),
    createdAt: loggedInAt,
    lastLoginAt: loggedInAt,
    goals,
  }
}

export function createGoal({ title, plantId, taskTitles }) {
  const cleanTitle = title.trim()
  const cleanTaskTitles = taskTitles.map((taskTitle) => taskTitle.trim()).filter(Boolean)
  const createdAt = new Date().toISOString()

  if (!cleanTitle) {
    throw new Error('Введите название цели')
  }

  if (!PLANTS.some((plant) => plant.id === plantId)) {
    throw new Error('Выберите растение')
  }

  if (cleanTaskTitles.length === 0) {
    throw new Error('Добавьте минимум одну задачу')
  }

  return {
    id: createId(),
    title: cleanTitle,
    plantId,
    createdAt,
    tasks: cleanTaskTitles.map(createTask),
  }
}

export function createTask(title) {
  const cleanTitle = title.trim()

  if (!cleanTitle) {
    throw new Error('Введите название задачи')
  }

  return {
    id: createId(),
    title: cleanTitle,
    completed: false,
    completedAt: null,
  }
}

export function updateGoalDetails(goal, { title, plantId }) {
  const cleanTitle = title.trim()

  if (!cleanTitle) {
    throw new Error('Введите название цели')
  }

  if (!PLANTS.some((plant) => plant.id === plantId)) {
    throw new Error('Выберите растение')
  }

  return {
    ...goal,
    title: cleanTitle,
    plantId,
  }
}

export function updateTaskTitle(task, title) {
  const cleanTitle = title.trim()

  if (!cleanTitle) {
    throw new Error('Введите название задачи')
  }

  return {
    ...task,
    title: cleanTitle,
  }
}

export function reorderTasks(tasks, taskId, targetTaskId) {
  const taskIndex = tasks.findIndex((task) => task.id === taskId)
  const targetIndex = tasks.findIndex((task) => task.id === targetTaskId)

  if (taskIndex < 0 || targetIndex < 0 || taskIndex === targetIndex) {
    return tasks
  }

  const nextTasks = [...tasks]
  const [movedTask] = nextTasks.splice(taskIndex, 1)
  nextTasks.splice(targetIndex, 0, movedTask)

  return nextTasks
}

export function toggleTaskCompletion(task, completedAt = new Date().toISOString()) {
  if (task.completed) {
    return {
      ...task,
      completed: false,
      completedAt: null,
    }
  }

  return {
    ...task,
    completed: true,
    completedAt,
  }
}
