import ApiModule from "@/api/ApiModule";
import type { CreateTaskRequest, TaskListFilters, UpdateTaskRequest } from "@/types/request/taskRequest";
import type { DataResponse } from "@/types/response/apiResponse";
import type { TaskListMeta, TaskResponse } from "@/types/response/taskResponse";

export default class TasksApi extends ApiModule {
    async getAll(filters: TaskListFilters): Promise<{ tasks: TaskResponse[]; meta: TaskListMeta }> {
        const { data } = await this.client.get<DataResponse<TaskResponse[]> & { meta: TaskListMeta }>("/tasks", {
            params: filters,
        });

        return { tasks: data.data, meta: data.meta };
    }

    async find(id: number): Promise<TaskResponse> {
        const { data } = await this.client.get<DataResponse<TaskResponse>>(`/tasks/${id}`);
        return data.data;
    }

    async create(request: CreateTaskRequest): Promise<TaskResponse> {
        const { data } = await this.client.post<DataResponse<TaskResponse>>("/tasks", request);
        return data.data;
    }

    async update(id: number, request: UpdateTaskRequest): Promise<TaskResponse> {
        const { data } = await this.client.patch<DataResponse<TaskResponse>>(`/tasks/${id}`, request);
        return data.data;
    }

    async delete(id: number): Promise<void> {
        await this.client.delete(`/tasks/${id}`);
    }
}
