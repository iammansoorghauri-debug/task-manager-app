import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, type User,} from 'firebase/auth'
import { auth } from '../../lib/firebase'
import type { RootState } from '../../app/store'

interface AuthUser {
    uid: string
    email: string | null
}

interface AuthState {
    user: AuthUser | null
    loading: boolean
    error: string | null
}

const initialState: AuthState = {
    user: null,
    loading: false,
    error: null,
}

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: { email: string; password: string }) => {
        const userCredential = await signInWithEmailAndPassword(auth, credentials.email, credentials.password)
        return { uid: userCredential.user.uid, email: userCredential.user.email }
    }
)

export const registerUser = createAsyncThunk(
    'auth/register',
    async (credentials: { email: string; password: string }) => {
        const userCredential = await createUserWithEmailAndPassword(auth, credentials.email, credentials.password)
        return { uid: userCredential.user.uid, email: userCredential.user.email }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loggedOut: (state) => {
        state.user = null
        },
    },
    extraReducers: (builder) => {
        builder
        .addCase(loginUser.pending, (state) => {
            state.loading = true
            state.error = null
        })
        .addCase(loginUser.fulfilled, (state, action) => {
            state.loading = false
            state.user = action.payload
        })
        .addCase(loginUser.rejected, (state, action) => {
            state.loading = false
            state.error = action.error.message ?? 'Login failed'
        })
        .addCase(registerUser.pending, (state) => {
            state.loading = true
            state.error = null
        })
        .addCase(registerUser.fulfilled, (state, action) => {
            state.loading = false
            state.user = action.payload
        })
        .addCase(registerUser.rejected, (state, action) => {
            state.loading = false
            state.error = action.error.message ?? 'Registration failed'
        })
    },
})

export const { loggedOut } = authSlice.actions
export default authSlice.reducer


export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectAuthLoading = (state: RootState) => state.auth.loading
export const selectAuthError = (state: RootState) => state.auth.error