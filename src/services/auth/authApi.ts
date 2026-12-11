import ApiModule from "@/api/ApiModule";
import { clearToken, setToken } from "@/api/AuthToken";
import type { LoginRequest, RegisterRequest } from "@/types/request/authRequest";
import type { DataResponse } from "@/types/response/apiResponse";
import type { AuthResponse } from "@/types/response/authResponse";
import type { UserResponse } from "@/types/response/userResponse";

export default class AuthApi extends ApiModule {
    async register(request: RegisterRequest): Promise<AuthResponse> {
        // No se guarda el token: tras registrarse, el usuario inicia sesión manualmente
        const { data } = await this.client.post<AuthResponse>("/auth/register", request);
        return data;
    }

    async login(request: LoginRequest): Promise<AuthResponse> {
        const { data } = await this.client.post<AuthResponse>("/auth/login", request);
        setToken(data.token);
        return data;
    }

    async me(): Promise<UserResponse> {
        const { data } = await this.client.get<DataResponse<UserResponse>>("/auth/me");
        return data.data;
    }

    async logout(): Promise<void> {
        try {
            await this.client.post("/auth/logout");
        } finally {
            clearToken();
        }
    }
}
