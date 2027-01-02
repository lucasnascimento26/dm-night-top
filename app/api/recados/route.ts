// C:/Users/andre_m5d5/Desktop/damasnighttop/app/api/recados/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recadosAnonimos } from "@/lib/db/schema";
import { verificarConteudo } from "@/lib/moderation";
import { verificarRateLimit, extrairIp } from "@/lib/rate-limit";

// Mesma lógica usada no bot (confissoesHandler.js → extrairNumero)
function normalizarTelefone(input: string): string | null {
  let numero = input.replace(/\D/g, "");
  if (numero.length === 10 || numero.length === 11) numero = "55" + numero;
  if (numero.length >= 12 && numero.length <= 13) return numero;
  return null;
}

// Só aceita arquivos do Vercel Blob (impede o servidor de acessar links quaisquer)
function urlValida(u: unknown): boolean {
  if (!u) return true;
  if (typeof u !== "string") return false;
  try {
    const { protocol, hostname } = new URL(u);
    return protocol === "https:" && hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

// Só foto e música viram base64. Vídeo e GIF ficam apenas como link.
async function baixarComoBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  } catch (err) {
    console.error("[recados] falha ao baixar mídia para base64:", url, err);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { content, photoUrl, musicUrl, videoUrl, gifUrl, numeroDestinatario } = body as {
      content?: string;
      photoUrl?: string;
      musicUrl?: string;
      videoUrl?: string;
      gifUrl?: string;
      numeroDestinatario?: string;
    };

    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json({ error: "Mensagem vazia" }, { status: 400 });
    }

    if (!numeroDestinatario || typeof numeroDestinatario !== "string") {
      return NextResponse.json({ error: "Número de WhatsApp obrigatório" }, { status: 400 });
    }

    const numeroNormalizado = normalizarTelefone(numeroDestinatario);
    if (!numeroNormalizado) {
      return NextResponse.json(
        { error: "Número inválido. Use DDD + número, ex: (85) 99999-8888" },
        { status: 400 }
      );
    }

    if (![photoUrl, musicUrl, videoUrl, gifUrl].every(urlValida)) {
      return NextResponse.json({ error: "Arquivo inválido" }, { status: 400 });
    }

    const conteudoLimpo = content.trim();

    if (verificarConteudo(conteudoLimpo).bloqueado) {
      return NextResponse.json(
        {
          error:
            "Sua mensagem contém termos não permitidos. Reescreva o recado sem ofensas, ameaças ou conteúdo impróprio.",
        },
        { status: 422 }
      );
    }

    const ip = extrairIp(request);
    const rateLimit = await verificarRateLimit({ ip, numeroDestinatario: numeroNormalizado });
    if (!rateLimit.permitido) {
      return NextResponse.json({ error: rateLimit.motivo }, { status: 429 });
    }

    const [photoBase64, musicBase64] = await Promise.all([
      photoUrl ? baixarComoBase64(photoUrl) : Promise.resolve(null),
      musicUrl ? baixarComoBase64(musicUrl) : Promise.resolve(null),
    ]);

    await db.insert(recadosAnonimos).values({
      content: conteudoLimpo,
      photoUrl: photoUrl || null,
      musicUrl: musicUrl || null,
      videoUrl: videoUrl || null,
      gifUrl: gifUrl || null,
      photoBase64,
      musicBase64,
      numeroDestinatario: numeroNormalizado,
      status: "pendente",
      ip: ip || null,
      sinalizado: false,
      termosDetectados: null,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao salvar recado:", error);
    return NextResponse.json({ error: "Erro ao salvar recado" }, { status: 500 });
  }
}