
import AuthApi from "@/services/auth/authApi";
import TasksApi from "@/services/tasks/taskApi";
import TestsApi from "@/services/testingApi/testApi";
import ApiClient from "./ApiClient";

export default class ApiFactory {

    private static instance: ApiFactory;

    public readonly test: TestsApi;
    public readonly auth: AuthApi;
    public readonly tasks: TasksApi;

    private constructor() {

        this.test = new TestsApi(ApiClient);
        this.auth = new AuthApi(ApiClient);
        this.tasks = new TasksApi(ApiClient);

    }

    public static getInstance(): ApiFactory {

        if (!ApiFactory.instance) {
            ApiFactory.instance = new ApiFactory();
        }

        return ApiFactory.instance;
    }

}
