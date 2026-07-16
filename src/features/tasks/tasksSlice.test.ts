import { describe, it, expect } from 'vitest'
import tasksReducer, { filterByCategory, filterByStatus } from './tasksSlice'

describe('tasksSlice reducers', () => {
    it('should update the category filter', () => {
        const initialState = tasksReducer(undefined, { type: 'unknown' })
        const newState = tasksReducer(initialState, filterByCategory('work'))

        expect(newState.filter.category).toBe('work')
    })

    it('should update the status filter', () => {
        const initialState = tasksReducer(undefined, { type: 'unknown' })
        const newState = tasksReducer(initialState, filterByStatus('done'))

        expect(newState.filter.status).toBe('done')
    })
})