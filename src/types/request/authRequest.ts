// POST /auth/login
export type LoginRequest = {
    email: string
    password: string
}

// POST /auth/register
export type RegisterRequest = {
    name: string
    email: string
    password: string // mínimo 8 caracteres
    password_confirmation: string
}
