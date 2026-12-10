
import TestsApi from "@/services/testingApi/testApi";
import ApiClient from "./ApiClient";

// import UsersApi from "./modules/UsersApi";
// import PostsApi from "./modules/PostsApi";

export default class ApiFactory {

    private static instance: ApiFactory;

    public readonly test: TestsApi;

    private constructor() {

        this.test = new TestsApi(ApiClient);

    }

    public static getInstance(): ApiFactory {

        if (!ApiFactory.instance) {
            ApiFactory.instance = new ApiFactory();
        }

        return ApiFactory.instance;
    }

}
