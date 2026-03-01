import type { Request, Response } from 'express';
import axios from 'axios';

export default async function handler(req: Request, res: Response) {
  // CORS headers for Vercel Serverless Function
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const targetUrl = req.query.url as string;

  if (!targetUrl) {
    res.status(400).send('Missing "url" query parameter');
    return;
  }

  try {
    const response = await axios({
      method: 'GET',
      url: targetUrl,
      responseType: 'stream',
      headers: {
        'Referer': 'https://streamindia.co.in/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        'Accept': '*/*'
      },
    });

    const contentType = response.headers['content-type'] || '';
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }

    const isM3u8 = contentType.includes('mpegurl') || targetUrl.split('?')[0].endsWith('.m3u8');

    if (isM3u8) {
      let playlist = '';
      response.data.on('data', (chunk: Buffer) => {
        playlist += chunk.toString();
      });
      
      response.data.on('end', () => {
        const lines = playlist.split('\n');
        const rewrittenLines = lines.map(line => {
          const trimmedLine = line.trim();
          
          if (trimmedLine && !trimmedLine.startsWith('#')) {
            let absoluteUrl = trimmedLine;
            if (!trimmedLine.startsWith('http')) {
              absoluteUrl = new URL(trimmedLine, targetUrl).href;
            }
            return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
          }
          
          if (trimmedLine.startsWith('#EXT-X-KEY:') || trimmedLine.startsWith('#EXT-X-MEDIA:')) {
            return trimmedLine.replace(/URI="([^"]+)"/, (match, uri) => {
              let absoluteUri = uri;
              if (!uri.startsWith('http')) {
                absoluteUri = new URL(uri, targetUrl).href;
              }
              return `URI="/api/proxy?url=${encodeURIComponent(absoluteUri)}"`;
            });
          }
          
          return line;
        });
        
        res.send(rewrittenLines.join('\n'));
      });
    } else {
      response.data.pipe(res);
    }
  } catch (error: any) {
    console.error('Proxy error for URL:', targetUrl);
    if (error.response) {
      res.status(error.response.status).send(error.message);
    } else {
      res.status(500).send('Internal Server Error');
    }
  }
}
