import { Navigate } from 'react-router'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../features/auth/authSlice'
import type { ReactNode } from 'react'

interface ProtectedRouteProps {
    children: ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const user = useSelector(selectCurrentUser)
    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute