import { createSlice, createAsyncThunk, createEntityAdapter, type PayloadAction } from '@reduxjs/toolkit'
import { ref, set, remove, get, update } from 'firebase/database'
import { db } from '../../lib/firebase'
import type { Task, TaskStatus, Category } from '../../types'
import type { RootState } from '../../app/store'

const tasksAdapter = createEntityAdapter<Task>({
    sortComparer: (a, b) => a.order - b.order,
})

interface TasksExtraState {
    filter: {
        category: Category | 'all'
        status: TaskStatus | 'all'
    }
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
}

const initialState = tasksAdapter.getInitialState<TasksExtraState>({
    filter: { category: 'all', status: 'all' },
    status: 'idle',
})

// Fetch all tasks for the logged-in user, on login/app load
export const fetchTasks = createAsyncThunk(
    'tasks/fetch',
    async (uid: string) => {
        const snapshot = await get(ref(db, `tasks/${uid}`))
        if (!snapshot.exists()) return []
        const data = snapshot.val() as Record<string, Task>
        return Object.values(data)
    }
)

export const addTask = createAsyncThunk(
    'tasks/add',
    async ({ uid, title, category, description }: { uid: string; title: string; category: Category; description?: string }) => {
        const id = crypto.randomUUID()
        const newTask: Task = {
            id,
            title,
            ...(description ? { description } : {}),
            category,
            status: 'todo',
            order: Date.now(),
            createdAt: new Date().toISOString(),
        }
        await set(ref(db, `tasks/${uid}/${id}`), newTask)
        return newTask
    }
)

export const editTask = createAsyncThunk(
    'tasks/edit',
    async ({ uid, id, changes }: { uid: string; id: string; changes: Partial<Task> }) => {
        await update(ref(db, `tasks/${uid}/${id}`), changes)
        return { id, changes }
    }
)

export const removeTask = createAsyncThunk(
    'tasks/remove',
    async ({ uid, id }: { uid: string; id: string }) => {
        await remove(ref(db, `tasks/${uid}/${id}`))
        return id
    }
)

export const reorderTasks = createAsyncThunk(
    'tasks/reorder',
    async ({ uid, orderedIds }: { uid: string; orderedIds: string[] }) => {
        const updates: Record<string, number> = {}
        orderedIds.forEach((id, index) => {
            updates[`tasks/${uid}/${id}/order`] = index
        })
        await update(ref(db), updates)
        return orderedIds
    }
)

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        filterByCategory: (state, action: PayloadAction<Category | 'all'>) => {
            state.filter.category = action.payload
        },
        filterByStatus: (state, action: PayloadAction<TaskStatus | 'all'>) => {
            state.filter.status = action.payload
        },
    },
    extraReducers: (builder) => {
        builder
        // fetchTasks
        .addCase(fetchTasks.pending, (state) => {
            state.status = 'loading'
        })
        .addCase(fetchTasks.fulfilled, (state, action) => {
            state.status = 'succeeded'
            tasksAdapter.setAll(state, action.payload)
        })
        .addCase(fetchTasks.rejected, (state) => {
            state.status = 'failed'
        })
        // addTask — optimistic: add immediately on pending, using the arg we passed in
        .addCase(addTask.fulfilled, (state, action) => {
            tasksAdapter.addOne(state, action.payload)
        })
        // editTask
        .addCase(editTask.pending, (state, action) => {
            // optimistic update — apply immediately, before Firebase confirms
            tasksAdapter.updateOne(state, { id: action.meta.arg.id, changes: action.meta.arg.changes })
        })
        .addCase(editTask.rejected, (state, action) => {
            // rollback would go here in a fuller implementation — flagged as a known simplification
            console.error('Failed to update task', action.error)
        })
        // removeTask
        .addCase(removeTask.pending, (state, action) => {
            tasksAdapter.removeOne(state, action.meta.arg.id)
        })
        // reorderTasks
        .addCase(reorderTasks.pending, (state, action) => {
            const updates = action.meta.arg.orderedIds.map((id, index) => ({
                id,
                changes: { order: index },
            }))
            tasksAdapter.updateMany(state, updates)
        })
    },
})

export const { filterByCategory, filterByStatus } = tasksSlice.actions
export default tasksSlice.reducer

export const {
    selectAll: selectAllTasks,
    selectById: selectTaskById,
} = tasksAdapter.getSelectors<RootState>((state) => state.tasks)

export const selectFilteredTasks = (state: RootState): Task[] => {
    const tasks = selectAllTasks(state)
    const { category, status } = state.tasks.filter
    return tasks.filter((task) => {
        const categoryMatch = category === 'all' || task.category === category
        const statusMatch = status === 'all' || task.status === status
        return categoryMatch && statusMatch
    })
}