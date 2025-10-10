import { Context } from 'hono'
import { z } from 'zod'
import { urlParserService } from '../services/url-parser.service'
import { BadRequestError } from '../utils/errors'

const ParseUrlSchema = z.object({
  url: z.string().url('Invalid URL format')
})

export class UrlParserController {
  async parseUrl(c: Context) {
    const body = await c.req.json()
    
    const validated = ParseUrlSchema.parse(body)
    
    try {
      const data = await urlParserService.parseUrl(validated.url)
      
      return c.json({ data })
    } catch (error: any) {
      throw new BadRequestError(error.message || 'Failed to parse URL')
    }
  }
}