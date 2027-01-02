"use client";

import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { upload } from "@vercel/blob/client";
import Loader from "./components/Loader";
import styles from "./recado.module.css";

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

const LARGURA = 942; // largura da arte
const CORTE = 662; // cabeçalho cortado do topo da arte do formulário
const ESTICA = 510; // quanto a caixa de mensagem foi esticada
const ALTURA = 1670 - CORTE + ESTICA;

// Posição (em px da arte original) -> porcentagem da imagem do formulário
const area = (x: number, y: number, w: number, h: number, estica = 0): CSSProperties => ({
  left: `${(x / LARGURA) * 100}%`,
  top: `${((y - CORTE + (y >= 940 ? ESTICA : 0)) / ALTURA) * 100}%`,
  width: `${(w / LARGURA) * 100}%`,
  height: `${((h + estica) / ALTURA) * 100}%`,
});

export default function Page() {
  const [mensagem, setMensagem] = useState("");
  const [whats, setWhats] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [musica, setMusica] = useState<File | null>(null);
  const [aviso, setAviso] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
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
      <div className={styles.coluna}>
        <h1 className={styles.oculto}>Damas da Night: Recadinho do Coração</h1>
        <img
          src="/images/damas/topo.webp?v=3"
          alt="Amizade, respeito e diversão. Mande sua mensagem de forma anônima: desabafo, recado, indireta, elogio ou pensamento. O importante é falar o que sente! Na Damas da Night até o silêncio tem voz."
        />
        <form className={styles.form} onSubmit={enviar} noValidate>
          <img src="/images/damas/formulario.webp?v=3" alt="" />
          <textarea
            className={styles.mensagem}
            style={area(115, 728, 725, 254, ESTICA)}
            aria-label="Seu recadinho"
            placeholder={"Digite aqui o seu recadinho...\n(Sem se identificar)"}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
          <input
            className={styles.whats}
            style={area(270, 1085, 525, 66)}
            aria-label="WhatsApp de quem vai receber, com DDD"
            type="tel"
            inputMode="numeric"
            placeholder="(83) 99999-8888"
            value={whats}
            onChange={(e) => setWhats(mascara(e.target.value))}
          />
          <label className={styles.botao} style={area(250, 1192, 150, 155)} title={foto?.name}>
            <input type="file" accept="image/*" aria-label="Anexar foto" onChange={(e) => { escolher(e.target.files?.[0], MAX_FOTO, setFoto, "A foto precisa ter até 15MB."); e.target.value = ""; }} />
            {previa && <img src={previa} alt="" className={styles.previa} />}
            {foto && <span>✓</span>}
          </label>
          <label className={styles.botao} style={area(525, 1192, 185, 155)} title={musica?.name}>
            <input type="file" accept="audio/*,.opus,.ogg,.m4a,.aac,.flac,.mp3,.wav" aria-label="Anexar música" onChange={(e) => { escolher(e.target.files?.[0], MAX_MUSICA, setMusica, "O áudio precisa ter até 20MB."); e.target.value = ""; }} />
            {musica && <span>✓</span>}
          </label>
          <button type="submit" className={styles.enviar} style={area(180, 1378, 580, 145)} aria-label="Enviar" disabled={enviando} />
          <p role="status" className={styles.aviso} style={area(90, 1526, 762, 34)}>{enviando ? "Enviando..." : aviso}</p>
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
