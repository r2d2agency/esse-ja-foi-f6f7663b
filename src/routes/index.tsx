import { medirVenda } from "@/lib/funil-vendedor";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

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
  Check,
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
      "Cadastre seu carro uma vez, compare as ofertas de lojas verificadas e decida se quer vender.";
    const imagem = cfg?.seo_imagem_og_url?.trim() || `${DOMINIO}/civic.webp`;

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
    resposta: "Lojas e compradores profissionais verificados que tenham interesse no seu veículo.",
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
    title: "Sem ir de loja em loja",
    text: "Cadastre o carro uma vez para apresentá-lo a diferentes compradores.",
  },
  {
    Icon: ArrowLeftRight,
    title: "Compare as ofertas",
    text: "Veja os valores que cada loja oferece no mesmo painel.",
  },
  {
    Icon: ShieldCheck,
    title: "Você decide se vende",
    text: "Só aceite uma proposta se ela fizer sentido para você.",
  },
];

function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placa, setPlaca] = useState("");
  const [erro, setErro] = useState(false);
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
        <section id="inicio" className="overflow-hidden bg-[#03112a] text-white">
          <div className="mx-auto grid max-w-[1480px] items-center px-[4%] pb-9 lg:grid-cols-2 lg:pb-0">
            <div className="relative z-[1] mx-auto max-w-2xl pt-5 lg:py-16">
              <h1 className="text-[clamp(1.75rem,8.4vw,3.9rem)] font-extrabold leading-[1.07] tracking-[-0.045em] lg:text-[min(4.45vw,4.15rem)]">
                Faça as lojas
                <br /> disputarem a compra <br />
                <span className="text-[#00f0c7]">do seu carro.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base md:text-lg leading-snug text-slate-100 xl:text-2xl">
                Cadastre uma vez, receba ofertas de compradores verificados e escolha a melhor
                proposta.
              </p>
              <form
                className="mt-5 lg:mr-8"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isValidPlaca(placa)) {
                    setErro(true);
                    return;
                  }
                  sessionStorage.setItem("ejf_placa", placa);
                  medirVenda("placa_informada");
                  navigate({ to: user?.role === "vendedor" ? "/vendedor/cadastrar" : "/cadastro" });
                }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-0 sm:rounded-2xl sm:bg-white">
                  <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white px-5 text-[#071637] focus-within:ring-2 focus-within:ring-teal-400">
                    <Car className="shrink-0" />
                    <input
                      aria-label="Placa do veículo"
                      aria-invalid={erro}
                      placeholder="Digite a placa"
                      value={placa}
                      onChange={(e) => {
                        setPlaca(normalizePlaca(e.target.value).slice(0, 7));
                        setErro(false);
                      }}
                      className="h-14 min-w-0 flex-1 text-lg outline-none xl:h-16"
                    />
                  </label>
                  <button className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#00f0c7] px-5 font-extrabold text-[#03112a] hover:bg-teal-300 xl:h-16 xl:text-xl">
                    Receber propostas <ArrowRight />
                  </button>
                </div>
                {erro && (
                  <p role="alert" className="mt-2">
                    Confira a placa. Use ABC1234 ou ABC1D23.
                  </p>
                )}
              </form>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold xl:text-base">
                {["Sem compromisso de venda", "Tudo pelo celular"].map((t) => (
                  <span key={t} className="flex items-center gap-1">
                    <Check className="text-[#00f0c7]" size={19} />
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-2xl flex-col-reverse lg:block lg:py-10">
              <img
                src="/civic.webp"
                alt="Honda Civic prata"
                width="1536"
                height="1024"
                fetchPriority="high"
                className="w-full [mask-image:radial-gradient(ellipse_68%_64%,black_65%,transparent_100%)]"
              />
              <div className="relative mx-auto mt-5 w-full max-w-lg rounded-2xl bg-white p-3 lg:-mt-[9%] lg:p-4 text-[#071637] shadow-xl lg:mr-0">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                  <strong className="text-base xl:text-xl">Propostas recebidas</strong>
                  <small className="text-slate-600">Exemplo ilustrativo</small>
                </div>
                {["95.500", "99.200"].map((valor, i) => (
                  <div
                    key={valor}
                    className={
                      "mt-2 flex flex-wrap items-center gap-1 rounded-lg p-2 text-sm font-bold sm:gap-2 sm:p-3 sm:text-base " +
                      (i ? "bg-teal-100" : "bg-slate-100")
                    }
                  >
                    <Store size={19} />
                    Loja {i ? "B" : "A"}
                    <CheckCircle2 size={16} className="text-teal-700" />
                    {i === 1 && (
                      <span className="rounded-full bg-teal-200 px-2 py-1 text-xs max-[370px]:hidden">
                        Melhor oferta
                      </span>
                    )}
                    <strong className="ml-auto text-base sm:text-lg">R$ {valor}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-12 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Por que vender pelo Esse Já Foi?
          </h2>
          <div className="mt-9 grid gap-y-8 md:grid-cols-3 md:divide-x">
            {vantagens.map(({ Icon, title, text }) => (
              <article key={title} className="px-6">
                <Icon className="mx-auto mb-4 text-teal-500" size={50} />
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="como" className="bg-slate-50 px-6 py-14">
          <h2 className="text-center text-3xl font-extrabold">Como funciona</h2>
          <ol className="mx-auto mt-8 grid max-w-5xl gap-6 md:grid-cols-3">
            {[
              "Crie sua conta e adicione os dados e as fotos do carro.",
              "Acompanhe as propostas das lojas pelo painel.",
              "Escolha a oferta e siga as orientações para concluir a venda.",
            ].map((t, i) => (
              <li key={t} className="flex gap-4">
                <strong className="text-2xl text-teal-700">0{i + 1}</strong>
                {t}
              </li>
            ))}
          </ol>
        </section>
        <section className="mx-auto max-w-3xl px-6 pt-12 text-center">
          <h2 className="text-3xl font-extrabold">Quem está por trás do Esse Já Foi?</h2>
          <p className="mt-4 leading-relaxed text-slate-700">
            O Esse Já Foi conecta proprietários de veículos a lojas e compradores profissionais.
            Você compara as propostas no painel e decide se quer vender. Se aceitar, nossa equipe
            orienta você sobre documentação, pagamento e entrega.
          </p>
          <p className="my-4 text-sm text-slate-600">CNPJ 68.780.970/0001-90</p>
          <a
            href="https://wa.me/5511924869798"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-xl border border-teal-700 px-5 py-3 font-bold text-teal-800"
          >
            Tirar dúvidas pelo WhatsApp
          </a>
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
