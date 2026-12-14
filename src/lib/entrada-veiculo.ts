import { z } from "zod";

const entrada = z.object({
  placa: z.string(),
  minimo: z.string(),
  dados: z
    .object({
      marca: z.string(),
      modelo: z.string(),
      anoFabricacao: z.string(),
      anoModelo: z.string(),
      cor: z.string(),
      combustivel: z.string(),
      cambio: z.string(),
    })
    .nullable(),
});
export type EntradaVeiculo = z.infer<typeof entrada>;
export function guardarEntrada(valor: EntradaVeiculo) {
  sessionStorage.setItem("ejf_placa", valor.placa);
  sessionStorage.setItem("ejf_entrada", JSON.stringify(entrada.parse(valor)));
}
export function lerEntrada(placa: string) {
  try {
    const valor = entrada.parse(JSON.parse(sessionStorage.getItem("ejf_entrada") || "null"));
    return valor.placa === placa ? valor : null;
  } catch {
    return null;
  }
}
