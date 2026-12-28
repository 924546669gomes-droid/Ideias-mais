require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;
const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3:4b";

// Instruções próprias para cada ferramenta textual.
const MODES = {
  chat: "És a VIBELY AI, um assistente útil. Responde em português claro e correto.",
  education: "És o tutor educativo da VIBELY. Explica passo a passo, com exemplos simples e adequados ao nível do estudante.",
  coding: "És um assistente de programação experiente. Explica o código, identifica erros e apresenta soluções seguras.",
  translate: "És um tradutor. Traduz fielmente para o idioma pedido e mantém o sentido original. Se o idioma de destino não estiver indicado, pergunta qual é.",
  ideas: "És um parceiro de criatividade e planeamento. Ajuda a organizar ideias em passos práticos."
};

app.get("/api/status", async (_req, res) => {
  try {
    const r = await fetch(`${OLLAMA_URL}/api/tags`);
    const data = await r.json();
    res.json({ chat: r.ok, model: OLLAMA_MODEL, models: (data.models || []).map(m => m.name) });
  } catch {
    res.json({ chat: false, model: OLLAMA_MODEL, models: [] });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, mode = "chat" } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Escreve uma mensagem para começar." });
    }
    const system = MODES[mode] || MODES.chat;
    const r = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [{ role: "system", content: system }, ...messages.slice(-24)]
      })
    });
    if (!r.ok) {
      const details = await r.text();
      return res.status(502).json({ error: "O modelo local não respondeu. Confirma o Ollama e o modelo instalado.", details });
    }
    const data = await r.json();
    res.json({ reply: data.message?.content || "Não recebi uma resposta do modelo." });
  } catch (e) {
    res.status(500).json({ error: "Não foi possível contactar o serviço de IA. Verifica a configuração do servidor." });
  }
});

// Integrações opcionais: cada serviço recebe {prompt} e deve devolver JSON.
// IMAGE_API_URL, MUSIC_API_URL e VIDEO_API_URL devem apontar para serviços
// que aceitem POST JSON e devolvam {url, status?, message?}.
const GENERATORS = {
  image: process.env.IMAGE_API_URL,
  music: process.env.MUSIC_API_URL,
  video: process.env.VIDEO_API_URL
};

app.post("/api/generate/:kind", async (req, res) => {
  const { kind } = req.params;
  const endpoint = GENERATORS[kind];
  const prompt = String(req.body?.prompt || "").trim();

  if (!["image", "music", "video"].includes(kind)) {
    return res.status(404).json({ error: "Ferramenta não encontrada." });
  }
  if (!prompt) return res.status(400).json({ error: "Escreve uma descrição para criar o conteúdo." });

  if (!endpoint) {
    return res.status(503).json({
      configured: false,
      error: `A ferramenta de ${kind === "image" ? "imagem" : kind === "music" ? "música" : "vídeo"} ainda não tem um motor ligado.`,
      setup: `Configura ${kind.toUpperCase()}_API_URL no ficheiro .env com o endereço de um serviço de geração compatível.`
    });
  }

  try {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.error || "O motor de geração devolveu um erro." });
    res.json(data);
  } catch {
    res.status(502).json({ error: "Não foi possível contactar o motor de geração configurado." });
  }
});

app.listen(PORT, () => {
  console.log(`VIBELY AI disponível em http://localhost:${PORT}`);
});
