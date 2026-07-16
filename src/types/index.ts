export type Category = "work" | "personal" | "urgent" | "misc"

export type TaskStatus = "todo" | "in-progress" | "done"

export interface Task {
    id: string
    title: string
    description?: string
    category: Category
    status: TaskStatus
    order: number
    createdAt: string
}