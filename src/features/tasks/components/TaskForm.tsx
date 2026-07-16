import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addTask } from '../tasksSlice'
import { selectCurrentUser } from '../../auth/authSlice'
import type { AppDispatch } from '../../../app/store'
import type { Category } from '../../../types'

function TaskForm() {
    const dispatch = useDispatch<AppDispatch>()
    const user = useSelector(selectCurrentUser)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState<Category>('work')

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!title.trim() || !user) return
        dispatch(addTask({ uid: user.uid, title, category, description: description || undefined }))
        setTitle('')
        setDescription('')
        setCategory('work')
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-3"
            >
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
                required
                className="flex-1 min-w-0 rounded-lg border border-border px-3 py-2 text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
            />
            <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)"
                className="flex-1 min-w-0 rounded-lg border border-border px-3 py-2 text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
            />
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="rounded-lg border border-border px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
            >
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="urgent">Urgent</option>
                <option value="misc">Misc</option>
            </select>
            <button
                type="submit"
                className="rounded-lg bg-accent text-white font-medium px-4 py-2 hover:bg-accent-hover transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            >
                Add Task
            </button>
        </form>
    )
}

export default TaskForm