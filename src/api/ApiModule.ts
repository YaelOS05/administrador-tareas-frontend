
import type { AxiosInstance } from "axios";

export default abstract class ApiModule {
    protected readonly client: AxiosInstance;

    constructor(client: AxiosInstance) {
        this.client = client;
    }
}
