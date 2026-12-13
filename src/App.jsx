import { Fragment, useRef, useState } from 'react'
import { Ellipsis, Flower2, GripVertical, ListTodo, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  sortableKeyboardCoordinates,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  PLANTS,
  calculateProgress,
  cleanDisplayName,
  createGoal,
  createTask,
  createUser,
  getGrowthStage,
  normalizeDisplayName,
  reorderTasks,
  toggleTaskCompletion,
  updateGoalDetails,
  updateTaskTitle,
} from './bloom.js'
import {
  clearSession,
  countGoalsAndTasks,
  loadAppData,
  loadLegacyGoals,
  loadSession,
  saveAppData,
  saveSession,
} from './storage.js'
import IsometricGarden, { PlantPreview } from './components/IsometricGarden.jsx'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress as ShadcnProgress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import './App.css'

function FlowerMark({ color = '#b96f78', small = false }) {
  const size = small ? 18 : 26

  return (
    <svg
      className="flower-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <g fill={color}>
        <ellipse cx="16" cy="8" rx="5" ry="7" />
        <ellipse cx="24" cy="15" rx="7" ry="5" />
        <ellipse cx="18" cy="24" rx="5" ry="7" />
        <ellipse cx="8" cy="18" rx="7" ry="5" />
      </g>
      <circle cx="16" cy="16" r="4" fill="#d9b866" />
    </svg>
  )
}

function GoalProgress({ value }) {
  const displayValue = Math.round(value)

  return (
    <div className="progress">
      <div className="progress__labels">
        <span>Прогресс</span>
        <strong>{displayValue}%</strong>
      </div>
      <ShadcnProgress
        value={displayValue}
        className="bloom-progress"
        aria-label={`Прогресс ${displayValue}%`}
      />
    </div>
  )
}

function joinWarnings(...messages) {
  return messages.filter(Boolean).join(' ')
}

function ActionsMenu({ label, className = '', actions }) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger
        render={(
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={`context-menu__trigger ${className}`.trim()}
            aria-label={label}
          />
        )}
      >
        <Ellipsis aria-hidden="true" />
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          side="bottom"
          align="end"
          sideOffset={7}
          collisionPadding={12}
          className="context-menu__positioner"
        >
          <MenuPrimitive.Popup className="context-menu__popup">
            {actions.map((action, index) => {
              const Icon = action.icon

              return (
                <Fragment key={action.label}>
                  {action.dangerous && index > 0 && (
                    <MenuPrimitive.Separator className="context-menu__separator" />
                  )}
                  <MenuPrimitive.Item
                    className={action.dangerous ? 'context-menu__item context-menu__item--danger' : 'context-menu__item'}
                    onClick={action.onSelect}
                  >
                    <Icon aria-hidden="true" />
                    <span>{action.label}</span>
                  </MenuPrimitive.Item>
                </Fragment>
              )
            })}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
}

function initializeApp() {
  const storedData = loadAppData()
  const storedSession = loadSession(storedData.data)
  const legacyGoals = loadLegacyGoals()

  return {
    data: storedData.data,
    canPersist: storedData.canPersist,
    activeUserId: storedSession.activeUserId,
    legacyGoals,
    warning: joinWarnings(storedData.warning, legacyGoals.warning),
    sessionWarning: storedSession.warning,
  }
}

function LoginView({ warning, legacyGoalCount, onLogin }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const cleanName = cleanDisplayName(name)

    if (!cleanName) {
      setError('Введите имя')
      return
    }

    if (cleanName.length > 50) {
      setError('Имя должно быть не длиннее 50 символов')
      return
    }

    setError('')
    onLogin(cleanName)
  }

  return (
    <main className="login-shell">
      <section className="login-welcome" aria-labelledby="login-title">
        <div className="login-welcome__visual" aria-hidden="true">
          <div className="login-botanical-scene">
            <span className="login-botanical-scene__halo" />
            <PlantPreview plantId="peony" />
            <span className="login-botanical-scene__ground" />
          </div>
          <p>Пусть каждый маленький шаг становится частью вашего сада.</p>
        </div>

        <div className="login-card">
          <div className="brand login-brand" aria-label="Bloom — Grow Your Goals">
            <FlowerMark color="#58745b" />
            <span>Bloom</span>
            <small>Grow your goals</small>
          </div>

          <div className="login-card__heading">
            <p className="eyebrow">Персональный сад целей</p>
            <h1 id="login-title">Ваш сад начинается здесь</h1>
            <p>Создавайте большие цели, двигайтесь маленькими шагами и наблюдайте, как растёт ваш личный сад.</p>
          </div>

          {warning && <div className="storage-warning" role="alert">{warning}</div>}

          {legacyGoalCount > 0 && (
            <p className="migration-note" role="status">
              Найден сохранённый сад: {legacyGoalCount} целей. После продолжения он будет скопирован в первый профиль, а исходная запись останется в браузере.
            </p>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <label className="field-label" htmlFor="display-name">Имя</label>
            <Input
              id="display-name"
              className={error ? 'text-input login-name-input text-input--error' : 'text-input login-name-input'}
              value={name}
              maxLength={50}
              autoComplete="name"
              autoFocus
              placeholder="Ваше имя"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'display-name-error' : 'mock-login-note'}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
            />
            {error && <p className="field-error" id="display-name-error">{error}</p>}
            <Button type="submit" variant="primary" size="lg" className="button login-submit">
              Продолжить
            </Button>
          </form>

          <p className="login-card__note" id="mock-login-note">
            Демонстрационный вход без пароля. Профиль хранится только в этом браузере и не подтверждает личность.
          </p>
        </div>
      </section>
    </main>
  )
}

function GardenView({ goals, onCreate, onOpenTasks, onToggleTask, onAddTask }) {
  const totalTasks = goals.reduce((sum, goal) => sum + goal.tasks.length, 0)
  const completedTasks = goals.reduce(
    (sum, goal) => sum + goal.tasks.filter((task) => task.completed).length,
    0,
  )

  return (
    <section className="page-section" aria-labelledby="garden-title">
      <div className="garden-hero">
        <div className="garden-hero__copy">
          <p className="eyebrow">Единый сад</p>
          <h1 id="garden-title">Мой сад</h1>
          <p>Маленькие шаги укореняются и превращаются в ваш растущий сад.</p>
        </div>
        <dl className="garden-stats" aria-label="Краткая статистика сада">
          <div className="garden-stat">
            <dt>Целей</dt>
            <dd>{goals.length}</dd>
          </div>
          <div className="garden-stat">
            <dt>Задач выполнено</dt>
            <dd>{completedTasks}<span> / {totalTasks}</span></dd>
          </div>
        </dl>
        <Button
          type="button"
          variant="primary"
          size="lg"
          className="button garden-create-action"
          onClick={onCreate}
        >
          Создать цель
        </Button>
      </div>
      <IsometricGarden
        goals={goals}
        onOpenTasks={onOpenTasks}
        onToggleTask={onToggleTask}
        onAddTask={onAddTask}
      />
      <Button
        type="button"
        variant="floating"
        size="icon-lg"
        className="garden-fab"
        onClick={onCreate}
        aria-label="Создать цель"
      >
        <Plus aria-hidden="true" />
      </Button>
    </section>
  )
}

function restrictToVerticalAxis({ transform }) {
  return { ...transform, x: 0 }
}

function SortableTaskRow({ task, goalId, disabled, reduceMotion, onToggleTask, onEditTask, onDeleteTask }) {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled,
    transition: reduceMotion
      ? null
      : { duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? 'task-row task-row--dragging' : 'task-row'}
      style={style}
    >
      <label className={task.completed ? 'task task--completed' : 'task'}>
        <Checkbox
          checked={task.completed}
          onCheckedChange={() => onToggleTask(goalId, task.id)}
          className="task__checkbox"
          aria-label={`${task.completed ? 'Отменить выполнение' : 'Выполнить'}: ${task.title}`}
        />
        <span>{task.title}</span>
      </label>
      <Button
        ref={setActivatorNodeRef}
        type="button"
        variant="ghost"
        size="icon"
        className="task-row__drag-handle"
        disabled={disabled}
        {...attributes}
        {...listeners}
        aria-label={disabled
          ? `Изменение порядка недоступно: в цели одна задача «${task.title}»`
          : `Перетащить задачу «${task.title}»`}
      >
        <GripVertical aria-hidden="true" />
      </Button>
      <ActionsMenu
        label={`Действия с задачей «${task.title}»`}
        className="task-row__menu-trigger"
        actions={[
          { label: 'Редактировать', icon: Pencil, onSelect: () => onEditTask(goalId, task.id) },
          { label: 'Удалить', icon: Trash2, dangerous: true, onSelect: () => onDeleteTask(goalId, task.id) },
        ]}
      />
    </li>
  )
}

function TaskDragOverlay({ task }) {
  if (!task) return null

  return (
    <div className="task-row task-row--drag-overlay">
      <span className="task-row__overlay-title">{task.title}</span>
      <GripVertical aria-hidden="true" />
    </div>
  )
}

function TaskList({ goal, onToggleTask, onEditTask, onDeleteTask, onReorderTask }) {
  const [activeTaskId, setActiveTaskId] = useState(null)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )
  const taskIds = goal.tasks.map((task) => task.id)
  const activeTask = goal.tasks.find((task) => task.id === activeTaskId) ?? null
  const sortingDisabled = goal.tasks.length < 2

  function handleDragEnd({ active, over }) {
    setActiveTaskId(null)

    if (!over || active.id === over.id) return
    onReorderTask(goal.id, String(active.id), String(over.id))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragStart={({ active }) => setActiveTaskId(String(active.id))}
      onDragCancel={() => setActiveTaskId(null)}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <ul className={activeTaskId ? 'task-list task-list--reordering' : 'task-list'}>
          {goal.tasks.map((task) => (
            <SortableTaskRow
              key={task.id}
              task={task}
              goalId={goal.id}
              disabled={sortingDisabled}
              reduceMotion={reduceMotion}
              onToggleTask={onToggleTask}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
            />
          ))}
        </ul>
      </SortableContext>
      <DragOverlay dropAnimation={reduceMotion ? null : undefined}>
        <TaskDragOverlay task={activeTask} />
      </DragOverlay>
    </DndContext>
  )
}

function GoalsView({
  goals,
  onToggleTask,
  onGoToGarden,
  onEditGoal,
  onAddTask,
  onDeleteGoal,
  onEditTask,
  onDeleteTask,
  onReorderTask,
}) {
  return (
    <section className="page-section" aria-labelledby="goals-title">
      <div className="page-heading page-heading--simple">
        <div>
          <p className="eyebrow">Шаги к результату</p>
          <h1 id="goals-title">Цели и задачи</h1>
          <p>Отмечайте выполненные задачи — прогресс сада обновится автоматически.</p>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="list-empty">
          <h2>Здесь пока нет целей</h2>
          <p>Сначала создайте цель в разделе «Мой сад».</p>
          <Button type="button" variant="secondary" className="button" onClick={onGoToGarden}>
            Перейти в сад
          </Button>
        </div>
      ) : (
        <div className="goals-list">
          {goals.map((goal) => {
            const plant = PLANTS.find((item) => item.id === goal.plantId)
            const progress = calculateProgress(goal.tasks)
            const stage = getGrowthStage(progress)
            const completedCount = goal.tasks.filter((task) => task.completed).length

            return (
              <article className="goal-panel" key={goal.id}>
                <ActionsMenu
                  label={`Действия с целью «${goal.title}»`}
                  className="goal-panel__menu-trigger"
                  actions={[
                    { label: 'Редактировать цель', icon: Pencil, onSelect: () => onEditGoal(goal.id) },
                    { label: 'Добавить задачу', icon: Plus, onSelect: () => onAddTask(goal.id) },
                    { label: 'Удалить цель', icon: Trash2, dangerous: true, onSelect: () => onDeleteGoal(goal.id) },
                  ]}
                />
                <div className="goal-panel__heading">
                  <div className="goal-panel__plant">
                    <PlantPreview plantId={goal.plantId} />
                  </div>
                  <div className="goal-panel__title">
                    <span>{plant.name} · {stage.name}</span>
                    <h2>{goal.title}</h2>
                  </div>
                  <div className="goal-panel__progress">
                    <span>Выполнено</span>
                    <strong>{completedCount}/{goal.tasks.length}</strong>
                  </div>
                </div>
                <GoalProgress value={progress} />
                <div className="goal-panel__tasks-heading">
                  <span>Задачи</span>
                  <span>{goal.tasks.length}</span>
                </div>
                {goal.tasks.length === 0 ? (
                  <div className="goal-panel__empty-tasks">
                    <p>Пока нет задач</p>
                    <Button type="button" variant="secondary" size="sm" onClick={() => onAddTask(goal.id)}>
                      <Plus aria-hidden="true" />
                      Добавить задачу
                    </Button>
                  </div>
                ) : (
                  <TaskList
                    goal={goal}
                    onToggleTask={onToggleTask}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onReorderTask={onReorderTask}
                  />
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

function EditGoalForm({ goal, onSave, onCancel }) {
  const [title, setTitle] = useState(goal.title)
  const [plantId, setPlantId] = useState(goal.plantId)
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim()) {
      setError('Введите название цели')
      return
    }

    setError('')
    onSave({ title, plantId })
  }

  return (
    <form className="management-form" onSubmit={handleSubmit} noValidate>
      <div className="management-form__scroll">
        <label className="field-label" htmlFor="edit-goal-title">Название цели</label>
        <Input
          id="edit-goal-title"
          className={error ? 'text-input management-input text-input--error' : 'text-input management-input'}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (error) setError('')
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'edit-goal-title-error' : undefined}
          autoFocus
        />
        {error && <p className="field-error" id="edit-goal-title-error">{error}</p>}

        <fieldset className="management-form__plants">
          <legend>Растение</legend>
          <RadioGroup value={plantId} onValueChange={setPlantId} className="plant-options management-plant-options">
            {PLANTS.map((plant) => (
              <label
                key={plant.id}
                className={plantId === plant.id ? 'plant-option plant-option--selected' : 'plant-option'}
              >
                <span className="plant-option__visual">
                  <PlantPreview plantId={plant.id} />
                </span>
                <span className="plant-option__name">{plant.name}</span>
                <RadioGroupItem value={plant.id} className="plant-option__radio" aria-label={plant.name} />
              </label>
            ))}
          </RadioGroup>
        </fieldset>
      </div>
      <DialogFooter className="management-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" className="management-primary-action">Сохранить</Button>
      </DialogFooter>
    </form>
  )
}

function TaskNameForm({ initialTitle = '', submitLabel, onSave, onCancel }) {
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim()) {
      setError('Введите название задачи')
      return
    }

    setError('')
    onSave(title)
  }

  return (
    <form className="management-form" onSubmit={handleSubmit} noValidate>
      <div className="management-form__scroll">
        <label className="field-label" htmlFor="manage-task-title">Название задачи</label>
        <Input
          id="manage-task-title"
          className={error ? 'text-input management-input text-input--error' : 'text-input management-input'}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (error) setError('')
          }}
          placeholder="Например, прочитать главу"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'manage-task-title-error' : undefined}
          autoFocus
        />
        {error && <p className="field-error" id="manage-task-title-error">{error}</p>}
      </div>
      <DialogFooter className="management-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" className="management-primary-action">{submitLabel}</Button>
      </DialogFooter>
    </form>
  )
}

function DeleteConfirmation({ description, confirmLabel, onConfirm, onCancel }) {
  return (
    <div className="delete-confirmation">
      <p>{description}</p>
      <DialogFooter className="management-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="button" variant="destructive" className="delete-confirmation__action" onClick={onConfirm}>
          <Trash2 aria-hidden="true" />
          {confirmLabel}
        </Button>
      </DialogFooter>
    </div>
  )
}

function GoalManagementDialog({
  action,
  goal,
  task,
  onClose,
  onEditGoal,
  onAddTask,
  onEditTask,
  onDeleteGoal,
  onDeleteTask,
}) {
  if (!action || !goal) return null

  let title
  let description
  let content

  if (action.type === 'edit-goal') {
    title = 'Редактировать цель'
    description = 'Измените название или выберите другое растение. Задачи и прогресс сохранятся.'
    content = (
      <EditGoalForm
        key={`${action.type}-${goal.id}`}
        goal={goal}
        onSave={(values) => onEditGoal(goal.id, values)}
        onCancel={onClose}
      />
    )
  } else if (action.type === 'add-task') {
    title = 'Добавить задачу'
    description = `Новый шаг для цели «${goal.title}».`
    content = (
      <TaskNameForm
        key={`${action.type}-${goal.id}`}
        submitLabel="Добавить задачу"
        onSave={(taskTitle) => onAddTask(goal.id, taskTitle)}
        onCancel={onClose}
      />
    )
  } else if (action.type === 'edit-task' && task) {
    title = 'Редактировать задачу'
    description = `Измените название шага в цели «${goal.title}». Статус выполнения сохранится.`
    content = (
      <TaskNameForm
        key={`${action.type}-${task.id}`}
        initialTitle={task.title}
        submitLabel="Сохранить"
        onSave={(taskTitle) => onEditTask(goal.id, task.id, taskTitle)}
        onCancel={onClose}
      />
    )
  } else if (action.type === 'delete-goal') {
    title = 'Удалить цель?'
    description = 'Это действие нельзя отменить в текущей версии Bloom.'
    content = (
      <DeleteConfirmation
        description={`Цель «${goal.title}» и все связанные с ней задачи будут удалены.`}
        confirmLabel="Удалить цель"
        onConfirm={() => onDeleteGoal(goal.id)}
        onCancel={onClose}
      />
    )
  } else if (action.type === 'delete-task' && task) {
    title = 'Удалить задачу?'
    description = 'Прогресс цели будет пересчитан по оставшимся задачам.'
    content = (
      <DeleteConfirmation
        description={`Будет удалена только задача «${task.title}».`}
        confirmLabel="Удалить задачу"
        onConfirm={() => onDeleteTask(goal.id, task.id)}
        onCancel={onClose}
      />
    )
  } else {
    return null
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="management-dialog">
        <div className="sheet-handle" aria-hidden="true" />
        <DialogHeader className="management-dialog__header">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  )
}

function CreateGoalForm({ onSave, onCancel }) {
  const [title, setTitle] = useState('')
  const [plantId, setPlantId] = useState(PLANTS[0].id)
  const [taskTitles, setTaskTitles] = useState([''])
  const [errors, setErrors] = useState({})

  function updateTask(index, value) {
    setTaskTitles((currentTasks) =>
      currentTasks.map((taskTitle, taskIndex) => (taskIndex === index ? value : taskTitle)),
    )
  }

  function addTask() {
    setTaskTitles((currentTasks) => [...currentTasks, ''])
  }

  function removeTask(index) {
    setTaskTitles((currentTasks) => currentTasks.filter((_, taskIndex) => taskIndex !== index))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}
    if (!title.trim()) nextErrors.title = 'Введите название цели'
    if (!taskTitles.some((taskTitle) => taskTitle.trim())) {
      nextErrors.tasks = 'Добавьте минимум одну задачу'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave(createGoal({ title, plantId, taskTitles }))
  }

  return (
    <form className="goal-form" onSubmit={handleSubmit} noValidate>
      <div className="goal-form__scroll">
        <div
          className="form-block form-block--title"
          role="group"
          aria-labelledby="goal-title-heading"
        >
          <div className="goal-title-group">
            <div className="form-step-heading">
              <span className="form-step-heading__number" aria-hidden="true">01</span>
              <span className="form-step-heading__title" id="goal-title-heading">Название цели</span>
            </div>
            <Input
              id="goal-title"
              className={errors.title ? 'text-input goal-title-input text-input--error' : 'text-input goal-title-input'}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (errors.title) setErrors((current) => ({ ...current, title: undefined }))
              }}
              placeholder="Например, подготовиться к экзамену"
              aria-labelledby="goal-title-heading"
              aria-describedby={errors.title ? 'title-error' : undefined}
              aria-invalid={Boolean(errors.title)}
              autoFocus
            />
          </div>
          {errors.title && <p className="field-error" id="title-error">{errors.title}</p>}
        </div>

        <fieldset className="form-block" aria-labelledby="plant-step-heading">
          <div className="form-step-intro">
            <div className="form-step-heading">
              <span className="form-step-heading__number" aria-hidden="true">02</span>
              <span className="form-step-heading__title" id="plant-step-heading">Растение</span>
            </div>
            <p className="field-hint">Выберите, какое растение будет представлять вашу цель.</p>
          </div>
          <RadioGroup value={plantId} onValueChange={setPlantId} className="plant-options">
            {PLANTS.map((plant) => (
              <label
                key={plant.id}
                className={plantId === plant.id ? 'plant-option plant-option--selected' : 'plant-option'}
              >
                <span className="plant-option__visual">
                  <PlantPreview plantId={plant.id} />
                </span>
                <span className="plant-option__name">{plant.name}</span>
                <RadioGroupItem
                  value={plant.id}
                  className="plant-option__radio"
                  aria-label={plant.name}
                />
              </label>
            ))}
          </RadioGroup>
        </fieldset>

        <fieldset className="form-block" aria-labelledby="tasks-step-heading">
          <div className="form-step-intro">
            <div className="form-step-heading">
              <span className="form-step-heading__number" aria-hidden="true">03</span>
              <span className="form-step-heading__title" id="tasks-step-heading">Маленькие задачи</span>
            </div>
            <p className="field-hint">Добавьте минимум одну задачу, которая приблизит вас к цели.</p>
          </div>
          <div className="task-fields">
            {taskTitles.map((taskTitle, index) => (
              <div className="task-field" key={index}>
                <span className="task-field__number">{String(index + 1).padStart(2, '0')}</span>
                <Input
                  className={errors.tasks ? 'text-input text-input--error' : 'text-input'}
                  value={taskTitle}
                  onChange={(event) => {
                    updateTask(index, event.target.value)
                    if (errors.tasks) setErrors((current) => ({ ...current, tasks: undefined }))
                  }}
                  placeholder="Название задачи"
                  aria-label={`Задача ${index + 1}`}
                  aria-invalid={Boolean(errors.tasks)}
                />
                {taskTitles.length > 1 && (
                  <Button
                    type="button"
                    variant="icon"
                    size="icon"
                    className="icon-button"
                    onClick={() => removeTask(index)}
                    aria-label={`Удалить задачу ${index + 1}`}
                  >
                    ×
                  </Button>
                )}
              </div>
            ))}
          </div>
          {errors.tasks && <p className="field-error">{errors.tasks}</p>}
          <Button type="button" variant="ghost" className="add-task-button" onClick={addTask}>
            <span>＋</span> Добавить задачу
          </Button>
        </fieldset>
      </div>

      <DialogFooter className="form-actions">
        <Button type="button" variant="secondary" className="button" onClick={onCancel}>
          Отменить
        </Button>
        <Button type="submit" variant="primary" size="lg" className="button goal-save-button">
          Сохранить цель
        </Button>
      </DialogFooter>
    </form>
  )
}

function App() {
  const [initialStorage] = useState(initializeApp)
  const [appData, setAppData] = useState(initialStorage.data)
  const appDataRef = useRef(initialStorage.data)
  const [activeUserId, setActiveUserId] = useState(initialStorage.activeUserId)
  const [canPersist, setCanPersist] = useState(initialStorage.canPersist)
  const [storageWarning, setStorageWarning] = useState(initialStorage.warning)
  const [sessionWarning, setSessionWarning] = useState(initialStorage.sessionWarning)
  const [legacyGoals] = useState(initialStorage.legacyGoals)
  const [view, setView] = useState('garden')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [managementAction, setManagementAction] = useState(null)

  const activeUser = appData.users.find((user) => user.id === activeUserId) ?? null
  const goals = activeUser?.goals ?? []
  const managementGoal = managementAction
    ? goals.find((goal) => goal.id === managementAction.goalId) ?? null
    : null
  const managementTask = managementAction?.taskId && managementGoal
    ? managementGoal.tasks.find((task) => task.id === managementAction.taskId) ?? null
    : null
  const shouldImportLegacy = appData.users.length === 0
    && !appData.migrations.legacyGoalsV1
    && legacyGoals.canImport
    && legacyGoals.goals.length > 0

  function showWarning(message) {
    if (!message) return
    setStorageWarning((currentWarning) => joinWarnings(currentWarning, message))
  }

  function setCurrentData(nextData) {
    appDataRef.current = nextData
    setAppData(nextData)
  }

  function persistData(nextData) {
    if (!canPersist) return { ok: false, warning: storageWarning }

    const result = saveAppData(nextData)

    if (!result.ok) {
      setCanPersist(false)
      showWarning(result.warning)
    }

    return result
  }

  function commitData(nextData) {
    setCurrentData(nextData)
    return persistData(nextData)
  }

  function handleLogin(displayName) {
    const normalizedName = normalizeDisplayName(displayName)
    const loggedInAt = new Date().toISOString()
    const currentData = appDataRef.current
    const existingUser = currentData.users.find((user) => user.normalizedName === normalizedName)
    let targetUser
    let nextData
    let migrationCounts = null

    if (existingUser) {
      targetUser = { ...existingUser, lastLoginAt: loggedInAt }
      nextData = {
        ...currentData,
        users: currentData.users.map((user) => user.id === targetUser.id ? targetUser : user),
      }
    } else {
      const importedGoals = shouldImportLegacy ? legacyGoals.goals : []
      targetUser = createUser({ displayName, goals: importedGoals }, loggedInAt)
      migrationCounts = shouldImportLegacy ? countGoalsAndTasks(importedGoals) : null
      nextData = { ...currentData, users: [...currentData.users, targetUser] }
    }

    let dataResult = persistData(nextData)

    if (migrationCounts && dataResult.ok) {
      const verification = loadAppData()
      const verifiedUser = verification.data.users.find((user) => user.id === targetUser.id)
      const verifiedCounts = verifiedUser ? countGoalsAndTasks(verifiedUser.goals) : null
      const migrationVerified = verifiedCounts
        && verifiedCounts.goalCount === migrationCounts.goalCount
        && verifiedCounts.taskCount === migrationCounts.taskCount

      if (migrationVerified) {
        nextData = {
          ...nextData,
          migrations: {
            ...nextData.migrations,
            legacyGoalsV1: {
              status: 'imported',
              targetUserId: targetUser.id,
              importedAt: loggedInAt,
              ...migrationCounts,
            },
          },
        }
        dataResult = persistData(nextData)
      } else {
        showWarning('Не удалось подтвердить полноту переноса старого сада. Исходный ключ bloom:goals:v1 сохранён без изменений.')
      }
    }

    setCurrentData(nextData)

    if (dataResult.ok) {
      const sessionResult = saveSession(targetUser.id)
      setSessionWarning(sessionResult.warning)
    } else {
      setSessionWarning('Профиль открыт только в текущей вкладке; сохранённая сессия не создана.')
    }

    setActiveUserId(targetUser.id)
    setView('garden')
  }

  function handleLogout() {
    const result = clearSession()
    setSessionWarning(result.warning)

    setActiveUserId(null)
    setView('garden')
    setIsCreateOpen(false)
    setManagementAction(null)
  }

  function updateGoals(update) {
    if (!activeUserId) return

    const currentData = appDataRef.current
    const currentUser = currentData.users.find((user) => user.id === activeUserId)
    if (!currentUser) return

    const nextGoals = typeof update === 'function' ? update(currentUser.goals) : update
    const nextData = {
      ...currentData,
      users: currentData.users.map((user) =>
        user.id === activeUserId ? { ...user, goals: nextGoals } : user,
      ),
    }

    commitData(nextData)
  }

  function saveGoal(goal) {
    updateGoals((currentGoals) => [...currentGoals, goal])
    setView('garden')
    setIsCreateOpen(false)
  }

  function toggleTask(goalId, taskId) {
    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              tasks: goal.tasks.map((task) =>
                task.id === taskId ? toggleTaskCompletion(task) : task,
              ),
            }
          : goal,
      ),
    )
  }

  function openManagementAction(type, goalId, taskId = null) {
    setManagementAction({ type, goalId, taskId })
  }

  function editGoal(goalId, values) {
    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId ? updateGoalDetails(goal, values) : goal,
      ),
    )
    setManagementAction(null)
  }

  function addTaskToGoal(goalId, title) {
    const nextTask = createTask(title)

    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId ? { ...goal, tasks: [...goal.tasks, nextTask] } : goal,
      ),
    )
    setManagementAction(null)
  }

  function editTask(goalId, taskId, title) {
    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              tasks: goal.tasks.map((task) =>
                task.id === taskId ? updateTaskTitle(task, title) : task,
              ),
            }
          : goal,
      ),
    )
    setManagementAction(null)
  }

  function reorderGoalTask(goalId, taskId, targetTaskId) {
    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId
          ? { ...goal, tasks: reorderTasks(goal.tasks, taskId, targetTaskId) }
          : goal,
      ),
    )
  }

  function deleteGoal(goalId) {
    updateGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalId))
    setManagementAction(null)
  }

  function deleteTask(goalId, taskId) {
    updateGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId
          ? { ...goal, tasks: goal.tasks.filter((task) => task.id !== taskId) }
          : goal,
      ),
    )
    setManagementAction(null)
  }

  if (!activeUser) {
    return (
      <LoginView
        warning={joinWarnings(storageWarning, sessionWarning)}
        legacyGoalCount={shouldImportLegacy ? legacyGoals.goals.length : 0}
        onLogin={handleLogin}
      />
    )
  }

  return (
    <Tabs value={view} onValueChange={setView} className="app-shell">
      <header className="site-header">
        <div className="brand" aria-label="Bloom — Grow Your Goals">
          <FlowerMark color="#58745b" />
          <span>Bloom</span>
          <small>Grow your goals</small>
        </div>
        <nav aria-label="Основная навигация">
          <TabsList variant="line" className="main-nav">
            <TabsTrigger
              value="garden"
              className="main-nav__item"
              aria-label="Открыть сад"
              aria-current={view === 'garden' ? 'page' : undefined}
            >
              <Flower2 className="main-nav__icon" aria-hidden="true" />
              <span className="main-nav__label main-nav__label--desktop">Мой сад</span>
              <span className="main-nav__label main-nav__label--mobile">Сад</span>
            </TabsTrigger>
            <TabsTrigger
              value="goals"
              className="main-nav__item"
              aria-label="Открыть цели и задачи"
              aria-current={view === 'goals' ? 'page' : undefined}
            >
              <ListTodo className="main-nav__icon" aria-hidden="true" />
              <span className="main-nav__label main-nav__label--desktop">Цели и задачи</span>
              <span className="main-nav__label main-nav__label--mobile">Цели</span>
            </TabsTrigger>
          </TabsList>
        </nav>
        <div className="user-controls">
          <span className="user-name" title={activeUser.displayName}>{activeUser.displayName}</span>
          <Button
            type="button"
            variant="ghost"
            className="logout-button"
            onClick={handleLogout}
            aria-label={`Выйти из профиля ${activeUser.displayName}`}
          >
            <LogOut aria-hidden="true" />
            <span>Выйти</span>
          </Button>
        </div>
      </header>

      {joinWarnings(storageWarning, sessionWarning) && (
        <div className="storage-warning" role="alert">
          {joinWarnings(storageWarning, sessionWarning)}
        </div>
      )}

      <main>
        <TabsContent value="garden">
          <GardenView
            goals={goals}
            onCreate={() => setIsCreateOpen(true)}
            onOpenTasks={() => setView('goals')}
            onToggleTask={toggleTask}
            onAddTask={(goalId) => openManagementAction('add-task', goalId)}
          />
        </TabsContent>
        <TabsContent value="goals">
          <GoalsView
            goals={goals}
            onToggleTask={toggleTask}
            onGoToGarden={() => setView('garden')}
            onEditGoal={(goalId) => openManagementAction('edit-goal', goalId)}
            onAddTask={(goalId) => openManagementAction('add-task', goalId)}
            onDeleteGoal={(goalId) => openManagementAction('delete-goal', goalId)}
            onEditTask={(goalId, taskId) => openManagementAction('edit-task', goalId, taskId)}
            onDeleteTask={(goalId, taskId) => openManagementAction('delete-task', goalId, taskId)}
            onReorderTask={reorderGoalTask}
          />
        </TabsContent>
      </main>

      <footer className="site-footer">
        <span>Bloom</span>
        <span>Маленькие шаги становятся большим садом.</span>
      </footer>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="goal-dialog">
          <div className="sheet-handle goal-dialog__handle" aria-hidden="true" />
          <DialogHeader className="form-page__heading">
            <p className="eyebrow">Новая цель</p>
            <DialogTitle id="create-title">Что вы хотите вырастить?</DialogTitle>
            <DialogDescription>
              Сформулируйте цель, выберите растение и добавьте маленькие шаги.
            </DialogDescription>
          </DialogHeader>
          <CreateGoalForm onSave={saveGoal} onCancel={() => setIsCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <GoalManagementDialog
        action={managementAction}
        goal={managementGoal}
        task={managementTask}
        onClose={() => setManagementAction(null)}
        onEditGoal={editGoal}
        onAddTask={addTaskToGoal}
        onEditTask={editTask}
        onDeleteGoal={deleteGoal}
        onDeleteTask={deleteTask}
      />
    </Tabs>
  )
}

export default App
