// Envoltura que Laravel agrega a los API Resources
export type DataResponse<T> = {
    data: T
}

// Respuesta de error de validación (HTTP 422)
export type ValidationErrorResponse = {
    message: string
    errors: Record<string, string[]>
}
