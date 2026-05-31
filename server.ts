/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Check configuration state
app.get("/api/config", (req, res) => {
  res.json({
    hasApiKey: !!ai,
  });
});

// Interactive Truco AI Coach/Strategy Advisor
app.post("/api/truco/advice", async (req, res) => {
  try {
    const { playerHand, gameStage, opponentCall, myPoints, opponentPoints, customQuestion } = req.body;

    // Use default values if the client didn't supply them
    const handStr = playerHand && playerHand.length > 0 
      ? playerHand.map((c: any) => `${c.number} de ${c.suit}`).join(", ") 
      : "No especificadas";

    if (!ai) {
      return res.status(200).json({
        advice: `⚠️ **¡Atención jugador! El entrenador de IA está desconectado** por falta de clave API.
        
Para habilitar el análisis de jugadas inteligente por el Coach Criollo:
1. Agrega tu clave en el panel de **Secrets** / **Secrets Panel** de Google AI Studio con el nombre \`GEMINI_API_KEY\`.
2. O bien, ingresa una clave API válida.
        
*Mientras tanto, ¡podes seguir usando todas las guías interactivas offline, señas, calculadora de envido y árbol de cantos!*`
      });
    }

    const systemPrompt = `
Eres un entrenador experto del juego de cartas tradicional "Truco Argentino" llamado "El Viejo Truquero".
Tu objetivo es dar consejos lúdicos, pícaros pero sumamente estratégicos para un jugador que te está consultando en tiempo real durante una partida de Truco.

Aquí está la situación actual del jugador:
- Sus cartas en la mano: [${handStr}]
- Estado de la ronda actual: ${gameStage || 'Indefinido/Apenas empieza'}
- Lo que el rival cantó o hizo: ${opponentCall || 'Nada por ahora'}
- Puntos de la partida: Yo tengo ${myPoints || 0} pts - Rival tiene ${opponentPoints || 0} pts (se juega a un total de 30).
${customQuestion ? `- Pregunta específica del usuario: "${customQuestion}"` : ''}

Por favor, dales una respuesta que incluya:
1. **Análisis de sus cartas**: diles si su mano es fuerte o floja basado en la jerarquía del truco (como el ancho de espada, de basto, sietes bravos, treses, o cartas bajas si es que no tienen nada).
2. **Consejo para el tanto (Envido)**: diles cuál es su puntaje de envido y sugiere si deben cantarlo, revirar, aceptar ("quiero"), o usar la técnica de "La Mentira" (bluff).
3. **Estrategia para el Truco**: guíalos de forma astuta. Por ejemplo: "tira tu carta mediana para ganar la segunda", "anda al mazo si te cantan retruco y tenes cartas bajas", "juega con la psicología del rival si estás de Mano", etc.

REGLA DE TONO: Responde con mucha picardía y modismos tradicionales de Argentina o del Río de la Plata. Usa palabras como: "¡Che!", "¡Vení!", "¡Mirá!", "¡Sabalero!", "¡Guarda!", "¡Queré!", "¡Gritale!", "¡La ley del truco!". Usa viñetas con formato markdown y negritas para que la lectura sea ultra rápida (diseñado para mirar la pantalla al vuelo mientras están jugando). Sé sintético, máximo 200-240 palabras.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
    });

    res.json({ advice: response.text });
  } catch (error: any) {
    console.error("Error al llamar a Gemini:", error);
    res.status(500).json({ error: error.message || "Error al generar consejo del Coach" });
  }
});

// Integration with Vite development middleware and production serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export the app for serverless platforms like Vercel
export default app;

// Only start the server locally or in standard containers, but not in Vercel Serverless environment
if (!process.env.VERCEL) {
  startServer();
}
