import ApiModule from "@/api/ApiModule";
import type { testResponse } from "@/types/response/testResponse";

export default class TestsApi extends ApiModule {
    async testApi(): Promise<testResponse> {
        const { data } = await this.client.get<testResponse>("/test")
        return data;
    }
}