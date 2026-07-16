import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser, selectAuthLoading, selectAuthError, selectCurrentUser } from '../authSlice'
import type { AppDispatch } from '../../../app/store'

function Register() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const dispatch = useDispatch<AppDispatch>()
    const loading = useSelector(selectAuthLoading)
    const error = useSelector(selectAuthError)
    const user = useSelector(selectCurrentUser)
    const navigate = useNavigate()

    useEffect(() => {
        if (user) navigate('/')
    }, [user, navigate])

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        dispatch(registerUser({ email, password }))
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg px-4">
            <div className="w-full max-w-sm">
                <h1 className="font-display text-3xl font-semibold text-ink mb-1">Create an account</h1>
                <p className="text-muted mb-8">Start tracking your tasks.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-ink mb-1">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-ink mb-1">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            required
                            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
                        />
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-urgent bg-urgent/10 border border-urgent/20 rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-accent text-white font-medium py-2.5 hover:bg-accent-hover disabled:opacity-60 disabled:cursor-not-allowed transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                    >
                        {loading ? 'Creating account…' : 'Register'}
                    </button>
                </form>

                <p className="mt-6 text-sm text-muted text-center">
                    Already have an account?{' '}
                    <a href="/login" className="text-accent font-medium hover:underline">
                        Log in
                    </a>
                </p>
            </div>
        </div>
    )
}

export default Register