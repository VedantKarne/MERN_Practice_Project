# 07. Authorization Flow

Authorization is determining *what you are allowed to do*. 

In TaskFlow, authorization is handled primarily in the Service Layer.

## Global vs. Resource-Level Authorization

- **Global Authorization**: Are you logged in? (Handled by the `authenticate` middleware on routes).
- **Resource-Level Authorization**: Are you allowed to edit *this specific project*? (Handled in the Service layer).

## Project Permissions

Users can be added to Projects with different roles: `admin` or `member`.

- `admin`: Can edit the project, delete the project, and manage members.
- `member`: Can view the project, create tasks, edit tasks, and delete tasks.
- `non-member`: Cannot even view the project.

## How it's implemented

Look at `backend/src/services/project.service.ts`. 
When updating a project, we don't just find the project and update it. We check permissions first:

```typescript
// 1. Fetch the project
const project = await projectRepository.findById(projectId);
if (!project) throw new AppError('Project not found', 404);

// 2. Check if the requesting user is a member
const member = project.members.find(m => m.user.toString() === userId);
if (!member) {
  throw new AppError('You do not have access to this project', 403);
}

// 3. Check if they have the required role
if (member.role !== 'admin') {
  throw new AppError('Only project admins can update project details', 403);
}

// 4. Perform the action
return projectRepository.update(projectId, data);
```

By keeping this logic in the Service, we ensure that no matter how the update is triggered (via REST, GraphQL, or a background job in the future), the security rules are always enforced.
