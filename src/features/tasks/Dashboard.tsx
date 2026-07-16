import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Navbar from '../../shared/components/Navbar'
import FilterBar from './components/FilterBar'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import { fetchTasks } from './tasksSlice'
import { selectCurrentUser } from '../auth/authSlice'
import type { AppDispatch } from '../../app/store'

function Dashboard() {
    const dispatch = useDispatch<AppDispatch>()
    const user = useSelector(selectCurrentUser)

    useEffect(() => {
        if (user) dispatch(fetchTasks(user.uid))
    }, [user, dispatch])

    return (
        <div className="min-h-screen bg-bg">
            <Navbar />
            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="font-display text-2xl font-semibold text-ink mb-6">My Tasks</h1>
                <TaskForm />
                <div className="mt-6">
                    <FilterBar />
                </div>
                <div className="mt-4">
                    <TaskList />
                </div>
            </main>
        </div>
    )
}

export default Dashboard