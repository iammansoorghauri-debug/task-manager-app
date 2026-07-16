import { useDispatch, useSelector } from 'react-redux'
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers'
import { selectFilteredTasks, removeTask, editTask, reorderTasks } from '../tasksSlice'
import { selectCurrentUser } from '../../auth/authSlice'
import TaskCard from './TaskCard'
import type { AppDispatch } from '../../../app/store'
import type { TaskStatus } from '../../../types'

function TaskList() {
    const dispatch = useDispatch<AppDispatch>()
    const tasks = useSelector(selectFilteredTasks)
    const user = useSelector(selectCurrentUser)

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

    function handleDelete(id: string) {
        if (!user) return
        dispatch(removeTask({ uid: user.uid, id }))
    }

    function handleStatusChange(id: string, status: TaskStatus) {
        if (!user) return
        dispatch(editTask({ uid: user.uid, id, changes: { status } }))
    }

    function handleDragEnd(event: DragEndEvent) {
        if (!user) return
        const { active, over } = event
        if (!over || active.id === over.id) return

        const oldIndex = tasks.findIndex((t) => t.id === active.id)
        const newIndex = tasks.findIndex((t) => t.id === over.id)
        if (oldIndex === -1 || newIndex === -1) return

        const reordered = arrayMove(tasks, oldIndex, newIndex)
        dispatch(reorderTasks({ uid: user.uid, orderedIds: reordered.map((t) => t.id) }))
    }

    if (tasks.length === 0) {
        return <p>No tasks match your filters.</p>
    }

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={handleDragEnd}>
            <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                    {tasks.map((task) => (
                        <TaskCard key={task.id} task={task} onDelete={handleDelete} onStatusChange={handleStatusChange} />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    )
}

export default TaskList