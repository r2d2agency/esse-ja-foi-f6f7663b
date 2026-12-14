import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/use-auth";
import { formatPhone } from "@/lib/utils";
import { normalizePlaca } from "@/lib/validators";
import { LogoEsf } from "@/components/shared/LogoEsf";
import { medirVenda, useMedirEntrada } from "@/lib/funil-vendedor";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta de vendedor — ESSE JÁ FOI" },
      {
        name: "description",
        content:
          "Crie sua conta para acompanhar todo o processo de avaliação e venda do seu veículo na plataforma ESSE JÁ FOI.",
      },
      { property: "og:title", content: "Crie seu acesso — ESSE JÁ FOI" },
      {
        property: "og:description",
        content: "Cadastro rápido, sem compromisso e com acompanhamento completo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CriarConta,
});

type Erros = Partial<Record<"nome" | "whatsapp" | "email" | "password" | "termos", string>>;

function CriarConta() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [placa, setPlaca] = useState("");
  const [loading, setLoading] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [termos, setTermos] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    whatsapp: "",
    email: "",
    password: "",
  });

  useMedirEntrada("pre_cadastro_aberto");
  useEffect(() => {
    const saved = sessionStorage.getItem("ejf_placa");
    if (saved) setPlaca(normalizePlaca(saved));
  }, []);

  const senhaOk = {
    tamanho: form.password.length >= 8,
    letra: /[a-zA-Z]/.test(form.password),
    numero: /\d/.test(form.password),
  };

  const validar = () => {
    const e: Erros = {};
    if (form.nome.trim().length < 3) e.nome = "Informe pelo menos três letras.";
    if (form.whatsapp.replace(/\D/g, "").length < 10) e.whatsapp = "Informe um WhatsApp válido.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Informe um e-mail válido.";
    if (!senhaOk.tamanho || !senhaOk.letra || !senhaOk.numero)
      e.password = "A senha precisa ter 8 caracteres, uma letra e um número.";
    if (!termos) e.termos = "É preciso aceitar os termos para continuar.";
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validar()) return;
    setLoading(true);
    try {
      const { cadastrarVendedorFn } = await import("@/lib/vendedor.functions");
      const result = await cadastrarVendedorFn({
        data: {
          nome: form.nome.trim(),
          email: form.email.trim(),
          password: form.password,
          whatsapp: form.whatsapp,
        },
      });

      if (!result.ok) {
        toast.error(result.message || "Não foi possível criar sua conta. Tente novamente.");
        return;
      }

      login({ user: result.user });
      medirVenda("pre_cadastro_concluido");
      navigate({ to: "/vendedor/cadastrar", replace: true });
    } catch {
      toast.error("Não foi possível criar sua conta agora. Tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  const campo = (
    key: keyof typeof form,
    placeholder: string,
    props: React.ComponentProps<typeof Input> = {},
    mask?: (v: string) => string,
  ) => {
    const { type, ...resto } = props;
    const Campo = type === "password" ? PasswordInput : Input;
    return (
      <div>
        <Campo
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-12 rounded-xl border-slate-200 text-base"
          value={form[key]}
          onChange={(e) =>
            setForm({ ...form, [key]: mask ? mask(e.target.value) : e.target.value })
          }
          {...(type && type !== "password" ? { type } : {})}
          {...resto}
        />
        {erros[key as keyof Erros] && (
          <p className="mt-1.5 text-sm text-rose-600">{erros[key as keyof Erros]}</p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1fr_0.9fr]">
      <div className="flex flex-col px-6 py-5 lg:px-16 lg:py-14">
        <LogoEsf height={32} className="justify-center lg:justify-start" />

        <div className="mx-auto mt-5 w-full max-w-md lg:mt-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-700">
            1. Sua conta · 2. Seu veículo
          </p>{" "}
          <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900">
            Crie seu acesso
          </h1>
          <p className="mt-3 text-slate-500">
            Você entra direto no cadastro do veículo. Complete seu perfil e os documentos antes do
            envio final.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            {placa && (
              <div className="flex justify-between rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-900">
                <strong>Placa {placa}</strong>
                <span>Edite na próxima etapa</span>
              </div>
            )}
            {campo("nome", "Nome", { autoComplete: "name" })}
            {campo("whatsapp", "WhatsApp", { type: "tel", autoComplete: "tel" }, formatPhone)}
            {campo("email", "E-mail", { type: "email", autoComplete: "email" })}
            {campo("password", "Crie uma senha", {
              type: "password",
              autoComplete: "new-password",
            })}
            <p className="text-xs text-slate-600">
              Use pelo menos 8 caracteres, com letra e número.
            </p>
            <div className="flex items-start gap-3 pt-2">
              <Checkbox
                id="termos"
                checked={termos}
                onCheckedChange={(v) => setTermos(Boolean(v))}
                className="mt-1"
              />
              <label htmlFor="termos" className="text-sm leading-relaxed text-slate-600">
                Li e aceito os Termos de Uso e a{" "}
                <Link className="underline" to="/politica-de-privacidade">
                  Política de Privacidade
                </Link>
                .
              </label>
            </div>
            {erros.termos && <p className="text-sm text-rose-600">{erros.termos}</p>}

            <Button
              disabled={loading}
              className="h-12 w-full rounded-xl bg-teal-700 text-base font-bold text-white transition-colors hover:bg-teal-800"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continuar para meu veículo
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Já possui cadastro?{" "}
            <Link
              to="/login"
              className="font-semibold text-teal-700 underline-offset-4 hover:underline"
            >
              Entrar
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden lg:block">
        <img
          src="/vendedora.webp"
          alt="Motorista ao lado do carro"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-950/45" />
        <div className="absolute bottom-14 left-12 right-12 text-white">
          <p className="text-2xl font-black leading-tight">
            Você cadastra seu carro. Nós encontramos quem está disposto a pagar por ele.
          </p>
        </div>
      </div>
    </div>
  );
}
