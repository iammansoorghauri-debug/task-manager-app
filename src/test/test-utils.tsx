import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import tasksReducer from '../features/tasks/tasksSlice'

function renderWithProviders(ui: ReactElement) {
    const store = configureStore({
        reducer: {
        auth: authReducer,
        tasks: tasksReducer,
        },
    })

    return render(
        <Provider store={store}>
            <MemoryRouter>{ui}</MemoryRouter>
        </Provider>
    )
}

export { renderWithProviders }