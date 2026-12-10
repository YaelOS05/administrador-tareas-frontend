import axios from "axios";
import ApiError from "./ApiError";

export function handleApiError(error: unknown): ApiError {
    if (axios.isAxiosError(error)) {
        return new ApiError(
            error.response?.data?.message ?? "Error al comunicarse con el servidor.",
            error.response?.data?.errors ?? {}
        );
    }

    return new ApiError("Ha ocurrido un error inesperado.");
}