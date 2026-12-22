import { sql } from "drizzle-orm";
import { db } from "./db";

// DDD + últimos 8 dígitos: funciona com ou sem 55 e com ou sem o 9
function chave(numero: string) {
  let n = numero.replace(/\D/g, "").replace(/^0+/, "");
  if (n.length >= 12 && n.startsWith("55")) n = n.slice(2);
  if (n.length < 10 || n.length > 11) return null;
  return n.slice(0, 2) + n.slice(-8);
}

export async function buscarPorNumero(numero: string) {
  const alvo = chave(numero);
  if (!alvo) return null;

  const res: any = await db.execute(sql`
    SELECT user_id, nome, jid, jid_pv
    FROM damas_amigosecreto_participantes
    WHERE grupo = '120363412511975026@g.us' AND evento = 'natal'
  `);
  const linhas: any[] = res.rows ?? res;
  return linhas.find((p) => chave(p.user_id) === alvo) ?? null;
}
