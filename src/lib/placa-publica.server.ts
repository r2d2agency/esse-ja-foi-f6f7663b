import { getRequestIP } from "@tanstack/react-start/server";
import { consultarAgregadosPorPlaca } from "@/db/consulta-veicular.server";

const limites = new Map<string, number>();
let minuto = 0;
export async function identificar(placa: string) {
  const agora = Math.floor(Date.now() / 60000);
  if (minuto !== agora) {
    limites.clear();
    minuto = agora;
  }
  const ip = getRequestIP() || "local";
  const total = limites.get(ip) ?? 0;
  if (total >= 10) return null;
  limites.set(ip, total + 1);
  const resultado = await consultarAgregadosPorPlaca(placa);
  if (!resultado.ok) return null;
  const { marca, modelo, anoFabricacao, anoModelo, cor, combustivel, cambio } = resultado.dados;
  if (!marca && !modelo) return null;
  return { marca, modelo, anoFabricacao, anoModelo, cor, combustivel, cambio };
}
