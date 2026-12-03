import { ZodError } from 'zod';

export default function errorHandler(err, req, res, next) {
  // Return validation errors in a readable format.
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.issues[0].message,
    });
  }

  // Handle invalid MongoDB document IDs.
  if (err.name === 'CastError') {
    return res.status(404).json({
      message: 'Not found',
    });
  }

  // Log unexpected errors for debugging.
  console.error(err);

  return res.status(500).json({
    message: 'Something went wrong',
  });
}
