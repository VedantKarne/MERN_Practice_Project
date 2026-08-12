# 15. Feature Walkthrough

Let's walk through a specific feature: **Updating a Task's Status**.

## The UI
1. The user is on the `ProjectDetailPage`.
2. They click a task in the "To Do" column.
3. The `TaskCard` fires `onTaskClick(task)`, opening the `Modal` with the `TaskForm`.
4. The user changes the status dropdown to "In Progress" and clicks Save.

## The Frontend Request
1. `TaskForm` calls `onSubmit(data)`.
2. `ProjectDetailPage` receives the data and calls `updateTask({ taskId, projectId, data })`.
3. The `useUpdateTask` mutation fires.
4. It calls `taskApi.updateTask`, generating a `PATCH /api/tasks/:id` request.

## The Backend Processing
1. Express routes `PATCH /api/tasks/:id` to `TaskController.update`.
2. The controller extracts `req.params.id`, `req.body`, and `req.user.id`.
3. The controller calls `TaskService.update(taskId, userId, payload)`.
4. **Authorization Check**: The Service fetches the task, gets the `projectId`, and verifies the user is a member of that project.
5. The Service calls `TaskRepository.update(taskId, payload)`.
6. Mongoose updates the task in MongoDB and returns the updated document.
7. The Controller sends the response.

## The Frontend UI Update
1. The `useUpdateTask` mutation succeeds.
2. The `onSuccess` callback runs: `queryClient.invalidateQueries(['tasks', 'project', projectId])`.
3. The Modal closes.
4. TanStack Query automatically refetches the tasks for that project.
5. The `TaskBoard` receives the new task list.
6. The task now renders in the "In Progress" column.
