import { guardarEntrada, type EntradaVeiculo } from "@/lib/entrada-veiculo";
import { identificarPlacaFn } from "@/lib/consulta-veicular.functions";
import { maskMoeda } from "@/lib/brasil";
import { medirVenda } from "@/lib/funil-vendedor";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";

import { normalizePlaca, isValidPlaca } from "@/lib/validators";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Store,
  ArrowLeftRight,
  ShieldCheck,
  Menu,
  Car,
  CheckCircle2,
  ArrowRight,
  Loader2,
  LockKeyhole,
  MessagesSquare,
  Camera,
  FileCheck,
  Handshake,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { LogoEsf } from "@/components/shared/LogoEsf";
import { abrirConfiguracoesCookies } from "@/lib/cookies-consent";
import { obterConfiguracoesPublicasFn } from "@/lib/config-publica.functions";

const DOMINIO = "https://www.essejafoi.com.br";

export const Route = createFileRoute("/")({
  loader: async () => {
    try {
      const res = await obterConfiguracoesPublicasFn();
      return res.ok ? res.data : null;
    } catch {
      return null;
    }
  },
  head: ({ loaderData }) => {
    const cfg = loaderData;
    const url = `${DOMINIO}/`;
    const titulo =
      cfg?.seo_titulo_site?.trim() || "Esse Já Foi — Receba propostas para vender seu carro";
    const descricao =
      cfg?.seo_descricao_site?.trim() ||
      "Cadastre seu carro uma vez, compare as ofertas de lojas cadastradas e decida se quer vender.";
    const imagem = cfg?.seo_imagem_og_url?.trim() || `${DOMINIO}/vendedora.webp`;

    return {
      meta: [
        { title: titulo },
        { name: "description", content: descricao },
        {
          name: "keywords",
          content:
            "comprar carro usado, vender carro, lance de veículos online, veículos vistoriados, carros seminovos, lance de carros, marketplace de veículos, compra e venda de carros",
        },
        { name: "robots", content: "index, follow" },
        { name: "author", content: "Esse Já Foi" },
        { property: "og:title", content: titulo },
        { property: "og:description", content: descricao },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "Esse Já Foi" },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:image", content: imagem },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: titulo },
        { name: "twitter:description", content: descricao },
        { name: "twitter:image", content: imagem },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${DOMINIO}/#organization`,
                name: "Esse Já Foi",
                url: DOMINIO,
                logo: `${DOMINIO}/logo-esse-ja-foi.png`,
              },
              {
                "@type": "WebSite",
                "@id": `${DOMINIO}/#website`,
                url: DOMINIO,
                name: "Esse Já Foi",
                inLanguage: "pt-BR",
                publisher: { "@id": `${DOMINIO}/#organization` },
              },
              {
                "@type": "FAQPage",
                mainEntity: FAQ.map((item) => ({
                  "@type": "Question",
                  name: item.pergunta,
                  acceptedAnswer: { "@type": "Answer", text: item.resposta },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: LandingPage,
});

const FAQ = [
  {
    pergunta: "Quem pode fazer uma oferta pelo meu carro?",
    resposta: "Lojistas cadastrados que tenham interesse no seu veículo.",
  },
  {
    pergunta: "O que preciso para começar?",
    resposta:
      "Informe a placa, seu nome, WhatsApp, e-mail e senha. Você entra direto no cadastro do veículo. Antes do envio final, complete seu perfil e os documentos.",
  },
  {
    pergunta: "Sou obrigado a aceitar uma proposta?",
    resposta:
      "Não. Você pode analisar as propostas no painel e recusar as que não atenderem às suas expectativas.",
  },
  {
    pergunta: "Quanto tempo leva para receber ofertas?",
    resposta:
      "Depende do modelo, do estado do veículo e do interesse das lojas. Não há prazo ou valor garantido.",
  },
  {
    pergunta: "O que acontece se eu aceitar uma oferta?",
    resposta:
      "Você segue para a finalização da venda. Nossa equipe orienta você sobre a documentação, o pagamento e a entrega do carro.",
  },
];
const vantagens = [
  {
    Icon: Store,
    t: "Direto para as lojas",
    d: "Apresente seu carro a vários lojistas com um único cadastro.",
  },
  {
    Icon: LockKeyhole,
    t: "Seu mínimo é privado",
    d: "A equipe usa esse valor na análise. Os lojistas não veem o seu limite.",
  },
  {
    Icon: MessagesSquare,
    t: "Menos conversas soltas",
    d: "Veja as ofertas juntas no painel, sem divulgar seu telefone em classificados.",
  },
];
const passos = [
  {
    Icon: Camera,
    t: "Cadastre seu carro",
    d: "Informe a placa, crie seu acesso e adicione fotos e detalhes do carro.",
  },
  {
    Icon: FileCheck,
    t: "Envie seus documentos",
    d: "Nossa equipe confere a documentação e avalia o preço antes de apresentar o veículo às lojas.",
  },
  {
    Icon: Handshake,
    t: "Escolha a proposta",
    d: "Compare os valores no painel e aceite apenas se fizer sentido para você.",
  },
];
function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placa, setPlaca] = useState("");
  const [erro, setErro] = useState(false);
  const [minimo, setMinimo] = useState("");
  const [dados, setDados] = useState<EntradaVeiculo["dados"]>();
  useEffect(() => {
    if (!isValidPlaca(placa)) return;
    let ativo = true;
    const limite = setTimeout(() => {
      ativo = false;
      setDados(null);
    }, 10000);
    const timer = setTimeout(async () => {
      const resposta = await identificarPlacaFn({ data: { placa } }).catch(() => null);
      if (ativo) {
        clearTimeout(limite);
        setDados(resposta);
      }
    }, 450);
    return () => {
      ativo = false;
      clearTimeout(timer);
      clearTimeout(limite);
    };
  }, [placa]);
  const [menu, setMenu] = useState(false);
  return (
    <div className="bg-white text-[#071637]">
      <nav className="relative z-10 mx-auto flex max-w-[1480px] items-center gap-5 px-[4%] py-3 font-semibold md:gap-9">
        <LogoEsf height={48} className="mr-auto" />
        <div
          className={
            menu
              ? "absolute inset-x-0 top-full grid gap-5 bg-white p-6 shadow-xl md:static md:flex md:p-0 md:shadow-none"
              : "hidden gap-9 md:flex"
          }
          onClick={() => setMenu(false)}
        >
          <a href="#como">Como funciona</a>
          <a href="#faq">Dúvidas</a>
          <Link to="/comprador/cadastro">Sou comprador</Link>
        </div>
        <Link
          className="rounded-xl border-2 border-current px-4 py-2 text-sm hover:bg-slate-100"
          to={
            !user
              ? "/login"
              : user.role === "admin"
                ? "/admin"
                : user.role === "vendedor"
                  ? "/vendedor"
                  : "/comprador"
          }
        >
          {user ? "Meu painel" : "Entrar"}
        </Link>
        <button
          className="md:hidden"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </nav>
      <main>
        <section id="inicio" className="bg-[#051933] text-white">
          <div className="mx-auto grid max-w-[1480px] items-stretch lg:grid-cols-2">
            <div className="self-center px-[5%] py-5 md:py-12 lg:px-[9%] xl:py-16">
              <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-[#60efd8]">
                <Store size={18} /> Venda direta para lojistas
              </p>
              <h1 className="text-[clamp(2.15rem,5vw,4.6rem)] font-extrabold leading-[1.04] tracking-[-.05em]">
                Seu carro, direto
                <br />
                para <span className="text-[#43efce]">quem compra.</span>
              </h1>
              <p className="mt-3 max-w-lg text-base leading-snug text-slate-200 xl:text-xl">
                Defina seu preço e receba ofertas de lojistas cadastrados, sem anunciar em
                classificados.
              </p>
              <form
                className="mt-4 max-w-xl rounded-3xl bg-white p-4 text-[#071637] sm:p-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isValidPlaca(placa)) {
                    setErro(true);
                    return;
                  }
                  if (dados === undefined) return;
                  guardarEntrada({ placa, minimo, dados });
                  medirVenda("placa_informada");
                  navigate({ to: user?.role === "vendedor" ? "/vendedor/cadastrar" : "/cadastro" });
                }}
              >
                <label htmlFor="placa" className="font-bold">
                  Qual é a placa do seu carro?
                </label>
                <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-300 px-4 focus-within:ring-2 focus-within:ring-teal-500">
                  <Car className="shrink-0 text-teal-700" />
                  <input
                    id="placa"
                    className="h-14 w-full min-w-0 text-xl font-bold tracking-widest outline-none"
                    autoComplete="off"
                    placeholder="ABC1D23"
                    value={placa}
                    aria-invalid={erro}
                    onBlur={() => setErro(!!placa && !isValidPlaca(placa))}
                    onChange={(e) => {
                      const proxima = normalizePlaca(e.target.value).slice(0, 7);
                      if (proxima !== placa) {
                        setDados(undefined);
                        setMinimo("");
                        setPlaca(proxima);
                      }
                      setErro(false);
                    }}
                  />
                  {placa && (
                    <button
                      type="button"
                      aria-label="Limpar placa"
                      onClick={() => {
                        setPlaca("");
                        setMinimo("");
                        setDados(undefined);
                        setErro(false);
                      }}
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
                {erro && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    Use uma placa como ABC1234 ou ABC1D23.
                  </p>
                )}
                <div aria-live="polite">
                  {isValidPlaca(placa) ? (
                    dados === undefined ? (
                      <p className="mt-3 flex gap-2">
                        <Loader2 className="animate-spin" /> Identificando o veículo…
                      </p>
                    ) : (
                      <>
                        {dados ? (
                          <div className="my-4 rounded-xl bg-teal-50 p-3 text-teal-950">
                            <strong className="flex items-center gap-2">
                              <CheckCircle2 size={18} />
                              {dados.marca} {dados.modelo}
                            </strong>
                            <p className="text-sm">
                              {[
                                dados.anoModelo || dados.anoFabricacao,
                                dados.cor,
                                dados.combustivel,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                        ) : (
                          <p className="my-4 text-sm text-slate-600">
                            Não conseguimos identificar o veículo agora. Você pode preencher os
                            dados após entrar.
                          </p>
                        )}
                        <label htmlFor="minimo" className="font-bold">
                          Qual o mínimo que você aceitaria?
                        </label>
                        <input
                          id="minimo"
                          inputMode="numeric"
                          className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 text-lg font-semibold"
                          placeholder="R$ 0,00"
                          value={minimo}
                          onChange={(e) =>
                            setMinimo(maskMoeda(e.target.value.replace(/\D/g, "").slice(0, 11)))
                          }
                        />
                        <p className="mt-2 flex gap-2 text-xs text-slate-600">
                          <LockKeyhole size={15} />
                          Valor privado. Se preferir, defina depois.
                        </p>
                      </>
                    )
                  ) : (
                    <p className="mt-2 text-sm text-slate-600">
                      Identificação automática pela placa.
                    </p>
                  )}
                </div>
                <button
                  disabled={isValidPlaca(placa) && dados === undefined}
                  className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#14e4c0] px-3 py-3 font-bold hover:bg-teal-300 disabled:opacity-60"
                >
                  {dados === undefined ? "Identificar meu carro" : "Quero propostas de lojistas"}
                  <ArrowRight size={20} />
                </button>
              </form>
            </div>
            <div className="relative min-h-[350px] overflow-hidden lg:min-h-[570px]">
              <img
                src="/vendedora.webp"
                width="1254"
                height="1254"
                alt="Motorista olhando o celular ao lado do carro"
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#051933]/80 to-transparent px-6 pb-6 pt-20 sm:px-10 sm:pb-10">
                <div className="flex w-fit items-center gap-4 rounded-2xl bg-white/95 p-4 text-[#071637] shadow-lg">
                  <ShieldCheck size={36} className="shrink-0 text-teal-700" />
                  <div>
                    <strong>Você decide se vende</strong>
                    <p className="text-sm">Compare e recuse ofertas sem compromisso.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3 md:py-16">
          {vantagens.map(({ Icon, t, d }) => (
            <article key={t} className="flex gap-4">
              <span className="h-fit rounded-2xl bg-teal-50 p-3 text-teal-700">
                <Icon size={26} />
              </span>
              <div>
                <h2 className="text-xl font-bold">{t}</h2>
                <p className="mt-2 leading-relaxed text-slate-600">{d}</p>
              </div>
            </article>
          ))}
        </section>
        <section id="como" className="bg-[#f2f7f6]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 lg:grid-cols-2 lg:gap-20 lg:py-20">
            <img
              src="/lojista.webp"
              loading="lazy"
              width="1254"
              height="1254"
              alt="Proprietária conversando com um lojista sobre a venda do carro"
              className="aspect-[5/4] w-full rounded-[2rem] object-cover"
            />
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-teal-700">
                Como funciona
              </p>
              <h2 className="my-5 text-3xl font-extrabold tracking-tight md:text-4xl">
                Da placa à proposta, com você no controle.
              </h2>
              {passos.map(({ Icon, t, d }) => (
                <div key={t} className="flex gap-4 border-b border-slate-200 py-4">
                  <Icon className="shrink-0 text-teal-700" />
                  <div>
                    <h3 className="font-bold">{t}</h3>
                    <p className="mt-1 text-slate-600">{d}</p>
                  </div>
                </div>
              ))}
              <a
                className="mt-6 inline-flex items-center gap-2 font-bold text-teal-800"
                href="#inicio"
              >
                Começar pela placa <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              E se nenhuma oferta agradar?
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Você pode recusar todas. No Esse Já Foi, a decisão é sua. Se uma proposta fizer
              sentido, nossa equipe orienta você sobre documentação, pagamento e entrega.
            </p>
            <a
              className="mt-5 inline-flex items-center gap-2 font-bold text-teal-800"
              href="https://wa.me/5511924869798"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessagesSquare />
              Falar com a equipe no WhatsApp
            </a>
          </div>
          <div className="rounded-3xl bg-[#071c39] p-5 text-white md:p-8">
            <p className="flex items-center gap-2 text-sm text-teal-200">
              <ArrowLeftRight size={18} />
              Exemplo ilustrativo de propostas
            </p>
            {["95.500", "99.200"].map((v, i) => (
              <div
                key={v}
                className={
                  "mt-4 flex items-center justify-between rounded-xl p-4 font-bold " +
                  (i ? "bg-[#43efce] text-[#051933]" : "bg-white/10")
                }
              >
                <span>Loja {i ? "B" : "A"}</span>
                <span>R$ {v}</span>
              </div>
            ))}
            <p className="mt-4 text-sm text-slate-200">
              Neste exemplo, a segunda loja ofereceu R$ 3.700 a mais.
            </p>
          </div>
        </section>
        <section id="faq" className="mx-auto max-w-3xl px-6 py-14">
          <h2 className="mb-6 text-center text-3xl font-extrabold">Dúvidas frequentes</h2>
          <Accordion type="single" collapsible>
            {FAQ.map(({ pergunta, resposta }) => (
              <AccordionItem key={pergunta} value={pergunta}>
                <AccordionTrigger className="text-base font-semibold">{pergunta}</AccordionTrigger>
                <AccordionContent className="text-base text-slate-600">{resposta}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <a
            className="mx-auto mt-8 block w-fit rounded-xl bg-[#00f0c7] px-6 py-4 font-bold"
            href="#inicio"
          >
            Quero receber propostas
          </a>
        </section>
      </main>
      {/* Footer */}
      <footer className="bg-navy-dark text-slate-400 py-12 border-t border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center mb-6">
            <LogoEsf height={40} variant="dark" />
          </div>
          <div className="flex justify-center flex-wrap gap-6 text-sm mb-6">
            <Link to="/comprador/cadastro" className="hover:text-turquoise transition-colors">
              Comprar
            </Link>
            <a href="#inicio" className="hover:text-turquoise transition-colors">
              Vender
            </a>
            <Link to="/veiculos" className="hover:text-turquoise transition-colors">
              Estoque
            </Link>
            <a href="#faq" className="hover:text-turquoise transition-colors">
              FAQ
            </a>
            <Link to="/login" className="hover:text-turquoise transition-colors">
              Entrar
            </Link>
          </div>
          <div className="flex justify-center flex-wrap gap-6 text-sm mb-6">
            <Link to="/politica-de-privacidade" className="hover:text-turquoise transition-colors">
              Política de Privacidade
            </Link>
            <Link to="/politica-de-cookies" className="hover:text-turquoise transition-colors">
              Política de Cookies
            </Link>
            <button
              type="button"
              onClick={abrirConfiguracoesCookies}
              className="hover:text-turquoise transition-colors"
            >
              Configurações de Cookies
            </button>
          </div>
          <p className="text-sm text-center">© 2026 Esse Já Foi - Todos os direitos reservados.</p>
          <p className="mt-2 text-xs text-center text-slate-500">
            CNPJ 68.780.970/0001-90 • Tel: (11) 92486-9798
          </p>
          <p className="mt-2 text-xs text-center text-slate-500">Desenvolvido por TNS R2D2</p>
        </div>
      </footer>
    </div>
  );
}
