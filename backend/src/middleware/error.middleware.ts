import { Context } from 'hono'
import { ZodError } from 'zod'
import { AppError } from '../utils/errors'

export async function errorHandler(err: Error, c: Context) {
  console.error('Error:', err)

  // Zod validation errors
  if (err instanceof ZodError) {
    return c.json(
      {
        error: 'Validation error',
        details: err.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      },
      400
    )
  }

  // Custom app errors
  if (err instanceof AppError) {
    return c.json(
      {
        error: err.message
      },
      err.statusCode
    )
  }

  // Prisma errors
  if (err.constructor.name === 'PrismaClientKnownRequestError') {
    const prismaError = err as any
    
    if (prismaError.code === 'P2002') {
      return c.json(
        {
          error: 'Resource already exists'
        },
        409
      )
    }

    if (prismaError.code === 'P2025') {
      return c.json(
        {
          error: 'Resource not found'
        },
        404
      )
    }
  }

  // Unknown errors
  return c.json(
    {
      error: process.env.NODE_ENV === 'development' 
        ? err.message 
        : 'Internal server error'
    },
    500
  )
}