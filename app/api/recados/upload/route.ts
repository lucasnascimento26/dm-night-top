// C:/Users/andre_m5d5/Desktop/damasnighttop/app/api/recados/upload/route.ts
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";

const AUDIO_EXT = ["mp3", "m4a", "aac", "wav", "ogg", "opus", "flac", "webm"];
const IMAGE_EXT = ["jpg", "jpeg", "jfif", "png", "webp", "gif", "heic", "heif"];
const VIDEO_EXT = ["mp4", "mov", "3gp"];

const LIMITE_VIDEO_MB = 90;
const LIMITE_OUTROS_MB = 16;

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const ext = pathname.split(".").pop()?.toLowerCase() ?? "";
        const isMusica = pathname.startsWith("recados/musica-");
        const isFoto = pathname.startsWith("recados/foto-");
        const isVideo = pathname.startsWith("recados/video-");

        if (!isMusica && !isFoto && !isVideo) {
          throw new Error("Caminho de upload não permitido.");
        }
        if (isMusica && !AUDIO_EXT.includes(ext)) {
          throw new Error(`Formato de áudio não aceito: .${ext}`);
        }
        if (isFoto && !IMAGE_EXT.includes(ext)) {
          throw new Error(`Formato de imagem não aceito: .${ext}`);
        }
        if (isVideo && !VIDEO_EXT.includes(ext)) {
          throw new Error(`Formato de vídeo não aceito: .${ext}`);
        }

        return {
          allowedContentTypes: [
            "image/jpeg", "image/pjpeg", "image/png", "image/webp",
            "image/gif", "image/heic", "image/heif",
            "audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/aac",
            "audio/wav", "audio/x-wav", "audio/ogg", "audio/opus",
            "audio/webm", "audio/flac", "audio/x-flac",
            "video/mp4", "video/quicktime", "video/3gpp",
            // Windows às vezes manda o tipo genérico; a extensão já foi validada
            "application/octet-stream",
          ],
          maximumSizeInBytes: (isVideo ? LIMITE_VIDEO_MB : LIMITE_OUTROS_MB) * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    console.error("[upload] falhou:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}