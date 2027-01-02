"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { upload } from "@vercel/blob/client";
import Loader from "./components/Loader";
import styles from "./recado.module.css";

const LIMITE_MB = { foto: 16, musica: 16, gif: 16, video: 90 } as const;
type Tipo = keyof typeof LIMITE_MB;

const NOMES: Record<Tipo, string> = { foto: "A foto", musica: "O áudio", gif: "O GIF", video: "O vídeo" };

const DDDS = new Set(
  "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ")
);

// Só os dígitos, sem o "55" do país quando ele sobra
function digitos(v: string) {
  const n = v.replace(/\D/g, "");
  return n.length > 11 && n.startsWith("55") ? n.slice(2) : n;
}

function mascara(v: string) {
  const n = digitos(v.replace(/\D/g, "").slice(0, 13));
  if (!n) return "";
  if (n.length <= 2) return `(${n}`;
  const resto = n.slice(2, 11);
  const corte = resto.length === 9 ? 5 : 4;
  const fim = resto.length > corte ? `-${resto.slice(corte)}` : "";
  return `(${n.slice(0, 2)}) ${resto.slice(0, corte)}${fim}`;
}

async function subir(tipo: Tipo, arquivo: File) {
  const blob = await upload(`recados/${tipo}-${Date.now()}-${arquivo.name}`, arquivo, {
    access: "public",
    handleUploadUrl: "/api/recados/upload",
    multipart: tipo === "video",
  });
  return blob.url;
}

// O GIF sobe com o prefixo "foto" porque a rota de upload já o aceita assim
const subirGif = (arquivo: File) => subir("foto", arquivo);

// Endereço temporário do arquivo escolhido, para mostrar a miniatura
function usePrevia(arquivo: File | null) {
  const url = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

// Tamanho real de formulario-com-fundo.webp, em pixels
const LARGURA = 988;
const ALTURA = 2012;

// Posição na arte -> porcentagem (acompanha qualquer tamanho de tela)
const area = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / LARGURA) * 100}%`,
  top: `${(y / ALTURA) * 100}%`,
  width: `${(w / LARGURA) * 100}%`,
  height: `${(h / ALTURA) * 100}%`,
});

export default function Page() {
  const [mensagem, setMensagem] = useState("");
  const [whats, setWhats] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [musica, setMusica] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [gif, setGif] = useState<File | null>(null);
  const [aviso, setAviso] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const previa = usePrevia(foto);
  const previaVideo = usePrevia(video);
  const previaGif = usePrevia(gif);

  // Foguetinho que acompanha a rolagem da mensagem
  const textoRef = useRef<HTMLTextAreaElement>(null);
  const trilhoRef = useRef<HTMLDivElement>(null);
  const ultimaPosicao = useRef(0);
  const pouso = useRef<ReturnType<typeof setTimeout>>(undefined);

  function rolar() {
    const texto = textoRef.current;
    const trilho = trilhoRef.current;
    if (!texto || !trilho) return;

    const max = texto.scrollHeight - texto.clientHeight;
    trilho.hidden = max <= 0; // só aparece quando há o que rolar
    if (max > 0) trilho.style.setProperty("--pos", String(Math.min(1, Math.max(0, texto.scrollTop / max))));

    if (texto.scrollTop === ultimaPosicao.current) return;
    trilho.dataset.dir = texto.scrollTop > ultimaPosicao.current ? "desce" : "sobe";
    trilho.dataset.voando = "sim";
    ultimaPosicao.current = texto.scrollTop;
    clearTimeout(pouso.current);
    pouso.current = setTimeout(() => delete trilho.dataset.voando, 250);
  }

  useEffect(rolar, [mensagem]);
  // refaz a conta quando a caixa muda de tamanho (imagem carregou, tela girou)
  useEffect(() => {
    const observador = new ResizeObserver(rolar);
    if (textoRef.current) observador.observe(textoRef.current);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const sair = setTimeout(() => setIsExiting(true), 3200);
    const remover = setTimeout(() => setLoading(false), 4000);
    return () => {
      clearTimeout(sair);
      clearTimeout(remover);
    };
  }, []);

  function escolher(input: HTMLInputElement, tipo: Tipo, set: (f: File | null) => void) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (tipo === "gif" && !/\.gif$/i.test(file.name)) return setAviso("Escolha um arquivo .gif.");
    if (file.size > LIMITE_MB[tipo] * 1024 * 1024) {
      return setAviso(`${NOMES[tipo]} precisa ter até ${LIMITE_MB[tipo]} MB.`);
    }
    setAviso("");
    set(file);
  }

  // X vermelho que descarta o anexo escolhido
  const botaoX = (arquivo: File | null, set: (f: File | null) => void, x: number, y: number, nome: string) =>
    arquivo && (
      <button type="button" className={styles.remover} style={area(x, y, 62, 62)} aria-label={`Remover ${nome}`}
        disabled={enviando} onClick={() => set(null)}>
        ×
      </button>
    );

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const texto = mensagem.trim();
    const numero = digitos(whats);
    if (!texto) return setAviso("Escreva uma mensagem antes de enviar.");
    const valido =
      (numero.length === 10 || numero.length === 11) &&
      DDDS.has(numero.slice(0, 2)) &&
      (numero.length === 10 || numero[2] === "9");
    if (!valido) return setAviso("Número inválido. Confira o DDD e o número.");

    setAviso("");
    setEnviando(true);
    try {
      const photoUrl = foto ? await subir("foto", foto) : undefined;
      const musicUrl = musica ? await subir("musica", musica) : undefined;
      const videoUrl = video ? await subir("video", video) : undefined;
      const gifUrl = gif ? await subirGif(gif) : undefined;
      const res = await fetch("/api/recados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: texto, photoUrl, musicUrl, videoUrl, gifUrl, numeroDestinatario: numero }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Falha ao enviar");
      }
      setMensagem("");
      setWhats("");
      setFoto(null);
      setMusica(null);
      setVideo(null);
      setGif(null);
      setSucesso(true);
    } catch (err) {
      console.error("[recado] falhou:", err);
      setAviso(err instanceof Error ? err.message : "Não foi possível enviar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
    {loading && <Loader isExiting={isExiting} />}
    <main className={`${styles.fundo} ${loading ? "invisible" : "content-fade-in"}`}>
      <div className={styles.coluna}>
        <h1 className={styles.oculto}>Damas da Night: Recadinho do Coração</h1>
        <img
          src="/images/damas/topo.webp?v=9"
          alt="Amizade, respeito e diversão. Mande sua mensagem de forma anônima: desabafo, recado, indireta, elogio ou pensamento. O importante é falar o que sente! Na Damas da Night até o silêncio tem voz."
        />
        <form className={styles.form} onSubmit={enviar} noValidate>
          <img src="/images/damas/formulario.webp?v=8" alt="" />
          <textarea
            ref={textoRef}
            onScroll={rolar}
            className={styles.mensagem}
            style={area(112, 69, 787, 1117)}
            aria-label="Seu recadinho"
            placeholder={"Digite aqui o seu recadinho...\n(Sem se identificar)"}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
          <div ref={trilhoRef} className={styles.trilho} style={area(858, 225, 26, 915)} aria-hidden="true" hidden>
            <div className={styles.foguete}>
              <svg viewBox="0 0 12 18">
                <path d="M6 0C9 3 10 7 9 13H3C2 7 3 3 6 0Z" fill="#fff" />
                <path d="M3 9L0 16L3.5 13.5ZM9 9L12 16L8.5 13.5Z" fill="#f05aff" />
                <circle cx="6" cy="7" r="1.7" fill="#a21caf" />
              </svg>
              <span className={styles.fogo} />
            </div>
          </div>
          <input
            className={styles.whats}
            style={area(275, 1282, 565, 73)}
            aria-label="WhatsApp de quem vai receber, com DDD"
            type="tel"
            inputMode="numeric"
            placeholder="(83) 99999-8888"
            value={whats}
            onChange={(e) => setWhats(mascara(e.target.value))}
          />

          {/* Os botões abaixo são transparentes: o desenho já está na imagem */}
          <label className={styles.botao} style={area(262, 1385, 156, 150)} title={foto?.name}>
            <input type="file" accept="image/*,.jfif,.heic,.heif" aria-label="Anexar foto" onChange={(e) => escolher(e.target, "foto", setFoto)} />
            {previa && <img src={previa} alt="" className={styles.previa} />}
            {foto && <span>✓</span>}
          </label>

          <label className={styles.botao} style={area(566, 1385, 166, 150)} title={musica?.name}>
            <input type="file" accept="audio/*,.opus,.ogg,.m4a,.aac,.flac,.mp3,.wav" aria-label="Anexar música" onChange={(e) => escolher(e.target, "musica", setMusica)} />
            {musica && <span>✓</span>}
          </label>

          <label className={styles.botao} style={area(262, 1553, 156, 150)} title={video?.name}>
            <input type="file" accept="video/mp4,video/quicktime,video/3gpp,.mp4,.mov,.3gp" aria-label="Anexar vídeo" onChange={(e) => escolher(e.target, "video", setVideo)} />
            {previaVideo && <video src={previaVideo} className={styles.previa} autoPlay muted loop playsInline />}
            {video && <span>✓</span>}
          </label>

          <label className={styles.botao} style={area(566, 1553, 166, 150)} title={gif?.name}>
            <input type="file" accept="image/gif,.gif" aria-label="Anexar GIF" onChange={(e) => escolher(e.target, "gif", setGif)} />
            {previaGif && <img src={previaGif} alt="" className={styles.previa} />}
            {gif && <span>✓</span>}
          </label>

          {botaoX(foto, setFoto, 262, 1385, "a foto")}
          {botaoX(musica, setMusica, 566, 1385, "a música")}
          {botaoX(video, setVideo, 262, 1553, "o vídeo")}
          {botaoX(gif, setGif, 566, 1553, "o GIF")}

          <button type="submit" className={styles.enviar} style={area(183, 1725, 627, 135)} aria-label="Enviar" disabled={enviando} />
          {sucesso && (
            <div className={styles.sucesso} role="status">
              <p>Seu recadinho foi enviado! 💌</p>
              <button type="button" onClick={() => setSucesso(false)}>Enviar outro recado</button>
            </div>
          )}
        </form>
      </div>
    </main>
    {/* fica fora do <main> para cobrir a tela inteira */}
    {(enviando || aviso) && (
      <div className={styles.popup}>
        <div className={styles.caixa} role="alertdialog" aria-modal="true" aria-labelledby="texto-aviso">
          <p id="texto-aviso">{enviando ? "Enviando..." : aviso}</p>
          {!enviando && <button type="button" autoFocus onClick={() => setAviso("")}>OK</button>}
        </div>
      </div>
    )}
    </>
  );
}