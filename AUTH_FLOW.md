# Authentication Flow Documentation

## Overview

This application uses **Firebase Authentication** with **Redux Toolkit** for state management. The architecture follows Redux patterns with async thunks for handling async operations like login and registration.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    App Component                         │
│              (src/App.tsx)                               │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────▼───────────┐
         │   AppRoutes Component  │
         │  (src/routes/)         │
         └───────────┬───────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
   ┌────▼───┐  ┌────▼───┐   ┌────▼────┐
   │ Login  │  │Register │   │Dashboard│
   └────┬───┘  └────┬───┘   └────┬────┘
        │           │            │
   ┌────▼───────────▼────┐   ┌───▼──────────┐
   │  authSlice (Redux)  │   │ProtectedRoute│
   │  - loginUser        │   │ (checks auth)│
   │  - registerUser     │   └──────────────┘
   └─────────────────────┘
        │         ▲
        └─────────┼────────────────┐
                  │                │
        ┌─────────▼──────┐   ┌─────▼────────┐
        │  Firebase Auth │   │  Store State │
        │  - signIn      │   │  - user      │
        │  - createUser  │   │  - loading   │
        │                │   │  - error     │
        └────────────────┘   └──────────────┘
```

---

## Key Components

### 1. **Redux State (authSlice.ts)**

**State Structure:**

```typescript
{
  auth: {
    user: { uid: string, email: string } | null,
    loading: boolean,
    error: string | null
  }
}
```

**Async Thunks:**

- `loginUser`: Handles login with email/password
- `registerUser`: Handles registration with email/password

**Actions:**

- `loggedOut`: Manual logout action

**Selectors:**

- `selectCurrentUser`: Get current authenticated user
- `selectAuthLoading`: Get loading state
- `selectAuthError`: Get error messages

---

### 2. **Login Component (Login.tsx)**

**Flow:**

1. User enters email and password
2. Form submission dispatches `loginUser` thunk
3. Redux handles async operation (pending → fulfilled/rejected)
4. On success: User redirected to dashboard
5. On error: Error message displayed below form

**State Tracking:**

```
email (local state) ──┐
password (local state)┤──► handleSubmit()
                      └──► dispatch(loginUser())
                            │
                            ├─ Redux: loading = true
                            ├─ Firebase: signInWithEmailAndPassword()
                            ├─ Redux: user = payload (on success)
                            ├─ Redux: error = message (on failure)
                            └─ useEffect: if user → navigate('/')
```

---

### 3. **Register Component (Register.tsx)**

**Flow:**

1. User enters email and password
2. Form submission dispatches `registerUser` thunk
3. Redux handles async operation
4. On success: User redirected to dashboard
5. On error: Error message displayed

**State Tracking:**

```
Similar to Login, but uses registerUser thunk
```

---

### 4. **Protected Route (ProtectedRoute.tsx)**

**Gate Logic:**

```
User logged in? ──► YES ──► Render children (Dashboard)
    │
    └──► NO ──► <Navigate to="/login" />
```

**Redux Integration:**

```typescript
const user = useSelector(selectCurrentUser)
if (!user) return <Navigate to="/login" replace />
```

---

## Complete User Journey

### Scenario 1: New User Registration

```
1. User navigates to /register
2. Fills email & password
3. Clicks "Register" button
   ├─ handleSubmit() called
   ├─ dispatch(registerUser({email, password}))
   │  └─ createUserWithEmailAndPassword(auth, email, password)
   │     └─ Firebase creates account & returns userCredential
   ├─ authSlice processes result
   │  ├─ registerUser.fulfilled sets user to Redux state
   │  └─ loading = false
   ├─ useEffect detects user change
   │  └─ navigate('/') → Protected route
   └─ ProtectedRoute allows access → Dashboard renders
```

### Scenario 2: Returning User Login

```
1. User navigates to /login
2. Fills email & password
3. Clicks "Log in" button
   ├─ handleSubmit() called
   ├─ dispatch(loginUser({email, password}))
   │  └─ signInWithEmailAndPassword(auth, email, password)
   │     └─ Firebase authenticates & returns userCredential
   ├─ authSlice processes result
   │  ├─ loginUser.fulfilled sets user to Redux state
   │  └─ loading = false
   ├─ useEffect detects user change
   │  └─ navigate('/') → Protected route
   └─ ProtectedRoute allows access → Dashboard renders
```

### Scenario 3: Invalid Credentials

```
1. User navigates to /login
2. Enters wrong password
3. Clicks "Log in"
   ├─ dispatch(loginUser(...))
   ├─ Firebase throws error
   ├─ authSlice.rejected sets:
   │  ├─ error = "Firebase error message"
   │  └─ loading = false
   ├─ Error message displays in red box
   └─ User can retry
```

### Scenario 4: Unauthenticated Access

```
1. User manually navigates to /
2. ProtectedRoute checks Redux state
3. user = null (not logged in)
4. ProtectedRoute returns <Navigate to="/login" replace />
5. User redirected to login page
```

---

## State Machine

```
INITIAL STATE: { user: null, loading: false, error: null }

┌─────────────────────────────────────┐
│       UNAUTHENTICATED               │
│  (user: null, loading: false)       │
└────────────────────┬────────────────┘
                     │
         ┌───────────┴────────────┐
         │                        │
    [LOGIN]                  [REGISTER]
         │                        │
         └───────────┬────────────┘
                     │
         ┌───────────▼───────────┐
         │   LOADING STATE       │
         │  (loading: true)      │
         └───────────┬───────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
    [SUCCESS]              [ERROR]
         │                       │
    ┌────▼──────────┐      ┌─────▼──────────┐
    │ AUTHENTICATED │      │ UNAUTHENTICATED│
    │ (user: {...}) │      │ (error: "...") │
    │ (loading:false)│     │ (loading: false)│
    └───────────────┘      └────────────────┘
         │                        │
         │                        │
    [DASHBOARD]            [RETRY LOGIN/REGISTER]
         │                        │
         └────────────┬───────────┘
                      │
                  [LOGOUT]
                      │
                      ▼
              UNAUTHENTICATED
```

---

## Error Handling

**Firebase Error Types:**

| Error                       | Cause                    | User Message           |
| --------------------------- | ------------------------ | ---------------------- |
| `auth/user-not-found`       | Email doesn't exist      | Show in error box      |
| `auth/wrong-password`       | Incorrect password       | Show in error box      |
| `auth/email-already-in-use` | Email already registered | Show in error box      |
| `auth/weak-password`        | Password < 6 chars       | Show in error box      |
| Network errors              | No internet connection   | Firebase error message |

**Display:**

- Errors appear in red box below form
- `role="alert"` for accessibility
- `selectAuthError` selector provides error text

---

## Environment Validation

**Location:** `src/lib/validateEnv.ts`

**Checks:**

- All Firebase config variables are present
- Throws error if any variable is missing
- Prevents silent failures in production

**Setup:**

```bash
# Copy template
cp .env.example .env

# Fill in your Firebase credentials
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
# ... etc
```

---

## Route Structure

```
GET /               → ProtectedRoute → Dashboard (auth required)
GET /login          → Login component (public)
GET /register       → Register component (public)
GET /*              → NotFound component (404 page)
```

---

## Redux Integration Points

### Store Configuration

```typescript
// src/app/store.ts
const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: tasksReducer,
  },
});
```

### Component Usage

```typescript
// Dispatch actions
const dispatch = useDispatch<AppDispatch>();
dispatch(loginUser({ email, password }));

// Read state
const user = useSelector(selectCurrentUser);
const loading = useSelector(selectAuthLoading);
const error = useSelector(selectAuthError);
```

---

## Testing Scenarios

### Happy Path ✅

- Register with new email → Dashboard
- Login with valid credentials → Dashboard
- Invalid credentials shows error → Can retry
- Unauthenticated → Redirected to login

### Security ✅

- Protected route guards dashboard
- Logout clears Redux state
- Session persists with Firebase

### Edge Cases

- Network timeout → Firebase error message
- Invalid email format → Browser validation + server-side
- Weak password → Firebase enforces minimum

---

## Deployment Checklist

- [x] Environment variables (.env.example created)
- [x] Error handling implemented
- [x] 404 page added
- [x] Route protection in place
- [x] Loading states shown
- [x] Redux DevTools available (dev mode)
- [x] Firebase rules configured
- [x] CORS headers handled by Firebase

---

## Security Considerations

1. **Passwords**: Never stored in Redux/localStorage
2. **Firebase Auth**: Handles password hashing securely
3. **HTTPS**: Required for production (Firebase enforces)
4. **CORS**: Firebase handles cross-origin requests
5. **Token**: Firebase manages session tokens automatically
