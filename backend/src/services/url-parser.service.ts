import * as cheerio from 'cheerio'
import { da } from 'zod/locales'

export interface ParsedUrlData {
  title?: string
  description?: string
  price?: number
  imageUrl?: string
  siteName?: string
}

export class UrlParserService {
  async parseUrl(url: string): Promise<ParsedUrlData> {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WishlistBot/1.0)',
        },
        redirect: 'follow',
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const html = await response.text()
      const $ = cheerio.load(html)

      const data: ParsedUrlData = {}

      // Open Graph метатеги
      data.title = 
        $('meta[property="og:title"]').attr('content') ||
        $('meta[name="twitter:title"]').attr('content') ||
        $('title').text() ||
        undefined

      data.description = 
        $('meta[property="og:description"]').attr('content') ||
        $('meta[name="twitter:description"]').attr('content') ||
        $('meta[name="description"]').attr('content') ||
        undefined

      data.imageUrl = 
        $('meta[property="og:image"]').attr('content') ||
        $('meta[name="twitter:image"]').attr('content') ||
        undefined

      data.siteName = 
        $('meta[property="og:site_name"]').attr('content') ||
        undefined

      // Пытаемся найти цену (разные форматы)
      const priceText = 
        $('meta[property="product:price:amount"]').attr('content') ||
        $('meta[property="og:price:amount"]').attr('content') ||
        $('.price').first().text() ||
        $('[itemprop="price"]').attr('content') ||
        ''

      // Парсим цену
      if (priceText) {
        const priceMatch = priceText.match(/[\d\s]+[.,]?\d*/g)
        if (priceMatch) {
          const priceStr = priceMatch[0].replace(/\s/g, '').replace(',', '.')
          const parsed = parseFloat(priceStr)
          if (!isNaN(parsed)) {
            data.price = parsed
          }
        }
      }

      // Чистим данные
      if (data.title) {
        data.title = data.title.trim().substring(0, 200)
      }
      if (data.description) {
        data.description = data.description.trim().substring(0, 1000)
      }

      return data
    } catch (error) {
      console.error('Error parsing URL:', error)
      throw new Error('Failed to parse URL')
    }
  }
}

export const urlParserService = new UrlParserService()