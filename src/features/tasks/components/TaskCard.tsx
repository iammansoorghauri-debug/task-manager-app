import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, TaskStatus } from '../../../types'

interface TaskCardProps {
  task: Task
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: TaskStatus) => void
}

const categoryBorder: Record<string, string> = {
  work: 'border-l-work',
  personal: 'border-l-personal',
  urgent: 'border-l-urgent',
  misc: 'border-l-misc',
}

const categoryLabel: Record<string, string> = {
  work: 'text-work',
  personal: 'text-personal',
  urgent: 'text-urgent',
  misc: 'text-misc',
}

function TaskCard({ task, onDelete, onStatusChange }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border border-border ${categoryBorder[task.category]} border-l-4 rounded-xl p-4 flex items-start gap-3`}
    >
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted/50 hover:text-muted pt-1 select-none touch-none"
        aria-label="Drag to reorder"
      >
        ⠿
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className={`font-medium text-ink ${task.status === 'done' ? 'line-through text-muted' : ''}`}>
            {task.title}
          </h3>
          <span className={`text-xs font-medium uppercase tracking-wide ${categoryLabel[task.category]}`}>
            {task.category}
          </span>
        </div>
        {task.description && <p className="text-sm text-muted mt-1">{task.description}</p>}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          className="text-sm rounded-lg border border-border px-2 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <button
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task: ${task.title}`}
          className="text-sm text-muted hover:text-urgent transition px-2 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-urgent"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default TaskCard