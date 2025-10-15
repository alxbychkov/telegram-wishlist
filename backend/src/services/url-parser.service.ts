import * as cheerio from 'cheerio';
import { da } from 'zod/locales';

export interface ParsedUrlData {
  title?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  siteName?: string;
}

export class UrlParserService {
  async parseUrl(url: string): Promise<ParsedUrlData> {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WishlistBot/1.0)',
        },
        redirect: 'follow',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      const data: ParsedUrlData = {};

      // Open Graph метатеги
      data.title =
        $('meta[property="og:title"]').attr('content') ||
        $('meta[name="twitter:title"]').attr('content') ||
        $('title').text() ||
        undefined;

      data.description =
        $('meta[property="og:description"]').attr('content') ||
        $('meta[name="twitter:description"]').attr('content') ||
        $('meta[name="description"]').attr('content') ||
        undefined;

      data.imageUrl =
        $('meta[property="og:image"]').attr('content') ||
        $('meta[name="twitter:image"]').attr('content') ||
        undefined;

      data.siteName =
        $('meta[property="og:site_name"]').attr('content') || undefined;

      // Пытаемся найти цену (разные форматы)
      const priceText =
        $('meta[property="product:price:amount"]').attr('content') ||
        $('meta[property="og:price:amount"]').attr('content') ||
        $('.price').first().text() ||
        $('[itemprop="price"]').attr('content') ||
        '';

      // Парсим цену
      if (priceText) {
        const priceMatch = priceText.match(/[\d\s]+[.,]?\d*/g);
        if (priceMatch) {
          const priceStr = priceMatch[0].replace(/\s/g, '').replace(',', '.');
          const parsed = parseFloat(priceStr);
          if (!isNaN(parsed)) {
            data.price = parsed;
          }
        }
      }

      // if (!data.imageUrl) {
      //   const script = $('script[data-apiary="job"]');

      //   if (script.length > 0) {
      //     const scriptText = script.text();

      //     // RegExp для извлечения массива из deferredMetaGenerator([...])
      //     const match = scriptText.match(
      //       /deferredMetaGenerator\(\[([\s\S]*?)\]\)/
      //     );
      //     if (match && match[1]) {
      //       // Делаем валидный JSON: добавляем [] вокруг и исправляем кавычки, если нужно
      //       let jsonStr = '[' + match[1] + ']';
      //       // Удаляем лишние пробелы и исправляем возможные JS-особенности (если есть)
      //       jsonStr = jsonStr.replace(/,\s*\{/g, ',{').replace(/\s+/g, ' ');

      //       try {
      //         const metaArray = JSON.parse(jsonStr);

      //         // Извлекаем OG из массива
      //         metaArray.forEach((item: any) => {
      //           if (
      //             item.tagName === 'meta' &&
      //             item.attrs.property &&
      //             item.attrs.property.startsWith('og:')
      //           ) {
      //             switch (item.attrs.property) {
      //               case 'og:image':
      //                 data.imageUrl = item.attrs.content;
      //                 break;
      //               case 'og:title':
      //                 data.title = item.attrs.content;
      //                 break;
      //               case 'description':
      //                 if (!data.description)
      //                   data.description = item.attrs.content;
      //                 break;
      //             }
      //           }
      //         });
      //       } catch (e) {
      //         throw new Error(`JSON parse error: ${e}`);
      //       }
      //     }
      //   }
      // }

      if (!data.imageUrl) {
        // 2. Парсим JSON-LD
        interface ProductJsonLd {
          [key: string]: any;
        }
        const jsonLdData: { product: ProductJsonLd } = { product: {} };

        $('script[type="application/ld+json"]').each((_, script) => {
          try {
            const json = JSON.parse($(script).text());

            if (json['@type'] === 'Product') {
              jsonLdData.product = json;
            }
          } catch (e) {
            console.error('Ошибка парсинга JSON-LD:', e);
          }
        });

        Object.keys(jsonLdData.product).forEach((key) => {
          switch (key) {
            case 'image':
              data.imageUrl = jsonLdData.product[key];
              break;
            case 'name':
              data.title = jsonLdData.product[key];
              break;
            case 'description':
              data.description = jsonLdData.product[key];
              break;
            case 'offers':
              if (jsonLdData.product.offers.price)
                data.price = parseFloat(jsonLdData.product.offers.price);
              break;
          }
        });
      }

      // Чистим данные
      if (data.title) {
        data.title = data.title.trim().substring(0, 200);
      }
      if (data.description) {
        data.description = data.description.trim().substring(0, 1000);
      }

      return data;
    } catch (error) {
      console.error('Error parsing URL:', error);
      throw new Error('Failed to parse URL');
    }
  }
}

export const urlParserService = new UrlParserService();
