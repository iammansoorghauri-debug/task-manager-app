import { signOut as firebaseSignOut } from 'firebase/auth'
import { useDispatch } from 'react-redux'
import { auth } from '../../lib/firebase'
import { loggedOut } from '../../features/auth/authSlice'
import type { AppDispatch } from '../../app/store'

function Navbar() {
    const dispatch = useDispatch<AppDispatch>()

    async function handleLogout() {
        await firebaseSignOut(auth)
        dispatch(loggedOut())
    }

    return (
        <nav className="border-b border-border bg-white">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                <span className="font-display text-lg font-semibold text-ink">Tasks</span>
                <button
                    onClick={handleLogout}
                    className="text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 rounded-md px-3 py-2"
                >
                    Log out
                </button>
            </div>
        </nav>
    )
}

export default Navbar