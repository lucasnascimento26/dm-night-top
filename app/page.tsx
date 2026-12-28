"use client";

import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { upload } from "@vercel/blob/client";
import Loader from "./components/Loader";
import PopupAmigoSecreto from "./components/PopupAmigoSecreto";
import styles from "./pagina.module.css";

const MAX_FOTO = 15 * 1024 * 1024;
const MAX_MUSICA = 20 * 1024 * 1024;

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

async function subir(tipo: "foto" | "musica", arquivo: File) {
  const blob = await upload(`recados/${tipo}-${Date.now()}-${arquivo.name}`, arquivo, {
    access: "public",
    handleUploadUrl: "/api/recados/upload",
  });
  return blob.url;
}

// Posição (em px da arte 789x1994) -> porcentagem da parte de baixo (começa em y=945)
const area = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / 789) * 100}%`,
  top: `${((y - 945) / 1049) * 100}%`,
  width: `${(w / 789) * 100}%`,
  height: `${(h / 1049) * 100}%`,
});

export default function Page() {
  const [mensagem, setMensagem] = useState("");
  const [whats, setWhats] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [musica, setMusica] = useState<File | null>(null);
  const [aviso, setAviso] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [foraDaLista, setForaDaLista] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const previa = useMemo(() => (foto ? URL.createObjectURL(foto) : null), [foto]);

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);

  useEffect(() => {
    const sair = setTimeout(() => setIsExiting(true), 3200);
    const remover = setTimeout(() => setLoading(false), 4000);
    return () => {
      clearTimeout(sair);
      clearTimeout(remover);
    };
  }, []);

  function escolher(file: File | undefined, max: number, set: (f: File | null) => void, erro: string) {
    if (file && file.size > max) return setAviso(erro);
    setAviso("");
    set(file ?? null);
  }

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
      const res = await fetch("/api/recados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: texto, photoUrl, musicUrl, numeroDestinatario: numero }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (res.status === 403 && data?.codigo === "FORA_DA_LISTA") return setForaDaLista(true);
        throw new Error(data?.error || "Falha ao enviar");
      }
      setMensagem("");
      setWhats("");
      setFoto(null);
      setMusica(null);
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
      {foraDaLista && <PopupAmigoSecreto onClose={() => setForaDaLista(false)} />}
      <div className={styles.coluna}>
        <h1 className={styles.oculto}>Damas da Night: Recadinho do Coração. Feliz 2027!</h1>
        <img
          src="/images/damas/topo.webp"
          alt="Que seja um ano repleto de alegria, paz, amor e muitos motivos para sorrir! Mande sua mensagem de forma anônima: desabafo, recado, indireta, elogio ou pensamento."
        />
        <form className={styles.form} onSubmit={enviar} noValidate>
          <img src="/images/damas/formulario.webp" alt="" />
          <textarea
            className={styles.mensagem}
            style={area(134, 1215, 527, 245)}
            aria-label="Seu recadinho"
            placeholder={"Digite aqui o seu recadinho...\n(Sem se identificar)"}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
          <input
            className={styles.whats}
            style={area(224, 1556, 415, 56)}
            aria-label="WhatsApp de quem vai receber, com DDD"
            type="tel"
            inputMode="numeric"
            placeholder="(83) 99999-8888"
            value={whats}
            onChange={(e) => setWhats(mascara(e.target.value))}
          />
          <label className={styles.botao} style={area(250, 1636, 120, 106)} title={foto?.name}>
            <input type="file" accept="image/*" aria-label="Anexar foto" onChange={(e) => { escolher(e.target.files?.[0], MAX_FOTO, setFoto, "A foto precisa ter até 15MB."); e.target.value = ""; }} />
            {previa && <img src={previa} alt="" className={styles.previa} />}
            {foto && <span>✓</span>}
          </label>
          <label className={styles.botao} style={area(420, 1636, 140, 106)} title={musica?.name}>
            <input type="file" accept="audio/*,.opus,.ogg,.m4a,.aac,.flac,.mp3,.wav" aria-label="Anexar música" onChange={(e) => { escolher(e.target.files?.[0], MAX_MUSICA, setMusica, "O áudio precisa ter até 20MB."); e.target.value = ""; }} />
            {musica && <span>✓</span>}
          </label>
          <button type="submit" className={styles.enviar} style={area(195, 1764, 396, 82)} aria-label="Enviar" disabled={enviando} />
          <p role="status" className={styles.aviso} style={area(130, 1856, 530, 34)}>{enviando ? "Enviando..." : aviso}</p>
          {sucesso && (
            <div className={styles.sucesso} role="status">
              <p>Seu recadinho foi enviado! 💌</p>
              <button type="button" onClick={() => setSucesso(false)}>Enviar outro recado</button>
            </div>
          )}
        </form>
      </div>
    </main>
    </>
  );
}
