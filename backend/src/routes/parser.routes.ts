import { Hono } from 'hono'
import { UrlParserController } from '../controllers/url-parser.controller'

const parserController = new UrlParserController()

export const parserRoutes = new Hono()

parserRoutes.post('/parse-url', (c) => parserController.parseUrl(c))