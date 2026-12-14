import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

async function userIdFrom() {
  const { usuarioDaSessao } = await import("@/lib/sessao.server");
  return usuarioDaSessao();
}

export const obterConsultaRegistradaFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    try {
      const { adminOuOperacaoDaSessao } = await import("@/lib/sessao.server");
      await adminOuOperacaoDaSessao();
      const m = await import("@/db/consulta-veicular.server");
      return await m.obterConsultaRegistrada(data.id);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao acompanhar a consulta." };
    }
  });

export const getProvedorConsultaFn = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const m = await import("@/db/consulta-veicular.server");
    return { ok: true as const, data: await m.getProvedorConsulta() };
  } catch (e: any) {
    return { ok: false as const, message: e?.message || "Erro ao carregar o provedor." };
  }
});

export const salvarProvedorConsultaFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        nome: z.string().trim().optional(),
        base_url: z.string().url(),
        caminho_consulta: z.string().trim().optional(),
        usuario: z.string().trim().optional(),
        senha: z.string().trim().optional(),
        ativo: z.boolean(),
      })

      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const m = await import("@/db/consulta-veicular.server");
      return await m.salvarProvedorConsulta(data);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao salvar o provedor." };
    }
  });

export const testarConexaoConsultaFn = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const m = await import("@/db/consulta-veicular.server");
    return await m.testarConexaoProvedor();
  } catch (e: any) {
    return { ok: false as const, message: e?.message || "Erro ao testar a conexão." };
  }
});

export const testarConsultaPlacaFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ placa: z.string().trim().min(7, "Informe a placa.") }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const m = await import("@/db/consulta-veicular.server");
      return await m.consultarPlacaAvulsa(data.placa);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao consultar a placa." };
    }
  });

export const identificarPlacaFn = createServerFn({method:"POST"})
  .validator(z.object({placa:z.string().regex(/^[A-Z]{3}\d[A-Z0-9]\d{2}$/)}))
  .handler(async ({data})=>{
    try {
      const {identificar}=await import("./placa-publica.server");
      return await identificar(data.placa);
    } catch {return null}
  });

/** Usada no cadastro do vendedor: preenche marca/modelo/ano/cor assim que ele digita a placa. */
export const consultarAgregadosPorPlacaFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ placa: z.string().trim().min(7, "Informe a placa.") }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      if (!(await userIdFrom())) return {ok:false as const,message:"Entre para consultar os dados completos."};
      const m = await import("@/db/consulta-veicular.server");
      return await m.consultarAgregadosPorPlaca(data.placa);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao consultar a placa." };
    }
  });

export const consultarLaudoVeiculoFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ veiculoId: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const criadoPor = await userIdFrom();
      const m = await import("@/db/consulta-veicular.server");
      return await m.consultarLaudoVeiculo(data.veiculoId, criadoPor);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao consultar." };
    }
  });

/** Usada no cadastro do veículo (admin): busca valor FIPE atual + histórico de desvalorização pela placa. */
export const consultarDesvalorizacaoFipeFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ veiculoId: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const { adminOuOperacaoDaSessao } = await import("@/lib/sessao.server");
      const {id: criadoPor} = await adminOuOperacaoDaSessao();
      const m = await import("@/db/consulta-veicular.server");
      return await m.consultarDesvalorizacaoFipe(data.veiculoId, criadoPor);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao consultar a FIPE." };
    }
  });

/** Usada na tela de configurações para testar o produto Desvalorização Fipe, só pela placa. */
export const testarDesvalorizacaoFipeFn = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ placa: z.string().trim().min(7, "Informe a placa.") }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const { adminOuOperacaoDaSessao } = await import("@/lib/sessao.server");
      await adminOuOperacaoDaSessao();
      const m = await import("@/db/consulta-veicular.server");
      return await m.consultarDesvalorizacaoFipePorPlaca(data.placa);
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao consultar a FIPE." };
    }
  });

export const listarConsultasVeiculoFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ veiculoId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    try {
      const { adminOuOperacaoDaSessao } = await import("@/lib/sessao.server");
      await adminOuOperacaoDaSessao();
      const m = await import("@/db/consulta-veicular.server");
      return { ok: true as const, data: await m.listarConsultasVeiculo(data.veiculoId) };
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao listar consultas." };
    }
  });

export const obterRelatorioConsultasFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ veiculoId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    try {
      const m = await import("@/db/consulta-veicular.server");
      return { ok: true as const, data: await m.obterRelatorioConsultas(data.veiculoId) };
    } catch (e: any) {
      return { ok: false as const, message: e?.message || "Erro ao montar relatório." };
    }
  });
