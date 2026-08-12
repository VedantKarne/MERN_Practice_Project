# 19. Cheat Sheet

A quick reference for the patterns used in this codebase.

## Express Controller Pattern
```typescript
export const getSomething = asyncHandler(async (req, res) => {
  // 1. Extract inputs
  const { id } = req.params;
  const userId = req.user.id;
  
  // 2. Call service
  const result = await someService.get(id, userId);
  
  // 3. Send response
  res.status(200).json({ success: true, data: result });
});
```

## Express Service Pattern
```typescript
export const get = async (id: string, userId: string) => {
  // 1. Fetch from repository
  const doc = await repository.findById(id);
  if (!doc) throw new AppError('Not found', 404);
  
  // 2. Enforce business rules
  if (doc.owner.toString() !== userId) {
    throw new AppError('Unauthorized', 403);
  }
  
  // 3. Return data
  return doc;
}
```

## React Hook Form + Zod Pattern
```tsx
const schema = z.object({ name: z.string().min(1) });
type FormData = z.infer<typeof schema>;

export function Form() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  return (
    <form onSubmit={handleSubmit((data) => console.log(data))}>
      <input {...register('name')} />
      {errors.name && <span>{errors.name.message}</span>}
    </form>
  );
}
```

## TanStack Query Mutation Pattern
```tsx
export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.createItem(data),
    onSuccess: () => {
      // Force the list query to refetch to show the new item
      queryClient.invalidateQueries({ queryKey: ['items'] });
    }
  });
}
```
