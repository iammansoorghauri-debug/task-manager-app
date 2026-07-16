import { useDispatch, useSelector } from 'react-redux'
import { filterByCategory, filterByStatus } from '../tasksSlice'
import type { AppDispatch, RootState } from '../../../app/store'
import type { Category, TaskStatus } from '../../../types'

function FilterBar() {
    const dispatch = useDispatch<AppDispatch>()
    const category = useSelector((state: RootState) => state.tasks.filter.category)
    const status = useSelector((state: RootState) => state.tasks.filter.status)

    return (
        <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
            <span className="text-muted font-medium">Category</span>
            <select
                value={category}
                onChange={(e) => dispatch(filterByCategory(e.target.value as Category | 'all'))}
                className="rounded-lg border border-border px-2.5 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
            >
                <option value="all">All</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="urgent">Urgent</option>
                <option value="misc">Misc</option>
            </select>
        </label>

        <label className="flex items-center gap-2">
            <span className="text-muted font-medium">Status</span>
            <select
                value={status}
                onChange={(e) => dispatch(filterByStatus(e.target.value as TaskStatus | 'all'))}
                className="rounded-lg border border-border px-2.5 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
            >
                <option value="all">All</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
            </select>
        </label>
        </div>
    )
}

export default FilterBar