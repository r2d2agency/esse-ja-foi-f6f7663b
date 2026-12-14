import { useEffect, useRef } from "react";
import { lerConsentimento } from "./cookies-consent";

export function medirVenda(
  event:
    | "placa_informada"
    | "pre_cadastro_aberto"
    | "pre_cadastro_concluido"
    | "veiculo_iniciado"
    | "veiculo_enviado",
) {
  if (typeof window === "undefined" || !lerConsentimento()?.categorias.analytics) return;
  const alvo = window as Window & { dataLayer?: unknown[] };
  (alvo.dataLayer ??= []).push({ event });
}

export function useMedirEntrada(evento: "pre_cadastro_aberto" | "veiculo_iniciado") {
  const registrado = useRef(false);
  useEffect(() => {
    if (registrado.current) return;
    registrado.current = true;
    medirVenda(evento);
  }, [evento]);
}
