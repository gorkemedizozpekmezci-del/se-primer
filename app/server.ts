import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // AI Tutor endpoint
  app.post('/api/tutor', async (req, res) => {
    const { thought, decisionTitle, situation, role, level } = req.body;

    let reply = '';

    if (ai) {
      try {
        const prompt = `Sen "SE Primer: Yazılım Mühendisliği" kriz simülasyonunda Sokratik bir AI Danışmansın (Prof. Turing).
Dark Academia ve profesyonel yazılım mühendisliği mentörü üslubuyla konuş.

Bağlam:
- Karar Aşaması: ${decisionTitle || 'Kriz Anı'}
- Durum: ${situation || 'Randevu sistemi çöktü'}
- Oyuncu Profili: ${role || 'Yazılım Mühendisi'}, Seviye: ${level || 'Deneyimli'}
- Oyuncunun Düşüncesi / Notu: "${thought || ''}"

KESİN KURALLAR:
1. Türkçe yanıt ver.
2. EN FAZLA 2 CÜMLE rehberlik/yorum + TAM OLARAK 1 SOKRATİK SORU (Toplam en fazla 3 kısa cümle). Asla uzun paragraflar yazma!
3. Doğru seçeneği ASLA söyleme. "A seçeneği", "B seçeneği", "A'yı seç", "B'yi seç", "geri dön", "canlıda yama yap", "kısa test koş", "hemen yayına al", "maskele", "ekibe at" gibi doğrudan emir, yönlendirme veya harf ASLA verme.
4. Eğer oyuncu doğrudan cevabı isterse ("Hangisi?", "Ne yapayım?", "A mı B mi?"), bir mühendisin kararın sonuçlarını tartması gerektiğini belirterek bunu kibarca reddet ve kararını vermesini sağlayacak derin bir analitik soru yönelt.
5. Sokratik, düşündürücü, sakin ve profesyonel ol.`;

        let response;
        try {
          response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: prompt,
          });
        } catch (firstErr: any) {
          console.error('Gemini API call with gemini-flash-latest failed:', firstErr);
          // Try gemini-2.5-flash as secondary valid model
          try {
            response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
            });
          } catch (secondErr: any) {
            console.error('Gemini API call with gemini-2.5-flash failed:', secondErr);
            throw secondErr;
          }
        }

        reply = response?.text?.trim() || '';
      } catch (err: any) {
        console.error('Gemini API call failed completely:', err);
      }
    }

    const source = reply ? 'gemini' : 'fallback';

    // Fallback if Gemini failed or is unavailable
    if (!reply) {
      const titleLower = (decisionTitle || '').toLowerCase();
      if (titleLower.includes('mimari') || titleLower.includes('1')) {
        reply = 'Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?';
      } else if (titleLower.includes('test') || titleLower.includes('2')) {
        reply = 'Canlı trafiği anında açmak yerine koşulacak 2 dakikalık smoke testinin risk-kazanç dengesi nedir?';
      } else {
        reply = 'Kriz anındaki aciliyet, yasal veri koruma (KVKK/GDPR) sorumluluklarını ortadan kaldırır mı?';
      }
    }

    return res.json({ reply, source });
  });

  // Serve static assets in production, or Vite middlewares in development
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
