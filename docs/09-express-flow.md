# 09. Express Flow

How the Node.js / Express backend is wired together.

## The Entry Point (`server.ts` & `app.ts`)

We split the server initialization into two files:
- `app.ts`: Configures all middleware and routes. It exports the raw Express `app` object. This is useful because Supertest (our testing framework) needs the `app` object without it actually listening on a port.
- `server.ts`: Connects to MongoDB, then calls `app.listen(PORT)`.

## Routing Architecture

We use a modular routing approach in `backend/src/routes/index.ts`:

```typescript
const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/projects', projectRoutes);
apiRouter.use('/tasks', taskRoutes);

app.use('/api', apiRouter);
```

This prefixes all routes with `/api`, preventing conflicts if you ever decide to serve a static frontend build from the same Express server.

## Wrapping Async Routes

In Express 4.x, if an asynchronous route handler throws an error, the server crashes or hangs indefinitely unless you wrap it in a `try/catch` and call `next(error)`.

To avoid writing `try/catch` in every single controller, we use the `asyncHandler` wrapper (`backend/src/utils/asyncHandler.ts`).

```typescript
// Instead of this:
export const getProject = async (req, res, next) => {
  try {
    const data = await service();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

// We write this:
export const getProject = asyncHandler(async (req, res) => {
  const data = await service();
  res.json(data);
});
```
The `asyncHandler` catches any unhandled promise rejections and passes them to the error middleware automatically.
