# 14. Error Handling

A robust app doesn't crash when things go wrong; it fails gracefully and tells the user what happened.

## Backend Error Flow

1. **Throw**: A service encounters an issue (e.g., email already taken).
   ```typescript
   throw new AppError('Email is taken', 409, ErrorCode.EMAIL_ALREADY_EXISTS);
   ```
2. **Catch**: The `asyncHandler` wrapping the controller catches the error and passes it to `next(err)`.
3. **Format**: The `errorHandler` middleware formats it:
   ```json
   {
     "success": false,
     "message": "Email is taken",
     "errorCode": "EMAIL_ALREADY_EXISTS"
   }
   ```

## Frontend Error Flow

1. **Catch**: The `useMutation` hook (e.g., `useRegister`) catches the Axios error.
2. **Display**: The `RegisterForm` component checks `mutation.error`.
3. **Render**: The UI extracts `error.response.data.message` and displays it in a red alert box above the form.

## Form Validation Errors

We use Zod on both the frontend and backend.
- **Frontend**: Prevents the form from even submitting if the data is invalid, providing instant feedback below the input field.
- **Backend**: Double-checks the data using the `validate` middleware. If an attacker bypasses the frontend validation, the backend throws a 422 error which is then displayed by the UI.
