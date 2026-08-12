# 10. MongoDB Flow

How data is structured and queried in MongoDB via Mongoose.

## Schema Design

MongoDB is a NoSQL document database. Unlike SQL, there are no strict foreign key constraints, but we still use `ObjectId` references to link collections.

Our key collections:
- `users`: Stores credentials and profile data.
- `projects`: Stores project metadata and an embedded array of members.
- `tasks`: Stores tasks, referencing both a `project` and an `assignee`.
- `refresh_tokens`: Stores hashed tokens. Uses a TTL (Time-To-Live) index to automatically delete expired tokens from the DB.

## Referencing vs Embedding

In `Project`, the `members` array is **embedded**.
```typescript
members: [{
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  role: { type: String, enum: ['admin', 'member'] }
}]
```
Because the list of members for a project is relatively small, embedding is efficient and allows us to easily fetch a project and see who has access in a single query.

In `Task`, the project is a **reference**.
```typescript
project: { type: Schema.Types.ObjectId, ref: 'Project' }
```
Because a project can have thousands of tasks, we do not embed tasks inside the project document (which has a 16MB limit). We keep tasks in their own collection and reference the project ID.

## Repositories
The actual Mongoose queries (`.find()`, `.populate()`, etc.) are isolated inside the `repositories/` folder. This ensures the rest of the application doesn't become tightly coupled to Mongoose syntax.
