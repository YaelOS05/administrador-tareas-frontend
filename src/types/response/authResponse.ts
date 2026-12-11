import type { UserResponse } from "./userResponse"

// Respuesta de POST /auth/login y POST /auth/register
export type AuthResponse = {
    user: UserResponse
    token: string
    token_type: "Bearer"
}
