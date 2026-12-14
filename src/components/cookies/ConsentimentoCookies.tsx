import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CATEGORIAS,
  PREFERENCIAS_PADRAO,
  TODAS_ACEITAS,
  aplicarConsentimento,
  lerConsentimento,
  salvarConsentimento,
  type CategoriaCookie,
  type PreferenciasCookies,
} from '@/lib/cookies-consent';

export function ConsentimentoCookies() {
  const [pronto, setPronto] = useState(false);
  const [mostrarBanner, setMostrarBanner] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [prefs, setPrefs] = useState<PreferenciasCookies>(PREFERENCIAS_PADRAO);

  useEffect(() => {
    const registro = lerConsentimento();
    if (registro) {
      setPrefs(registro.categorias);
      aplicarConsentimento(registro.categorias);
    } else {
      setMostrarBanner(true);
    }
    setPronto(true);

    const abrir = () => {
      const atual = lerConsentimento();
      if (atual) setPrefs(atual.categorias);
      setModalAberto(true);
    };
    window.addEventListener('ejf:abrir-cookies', abrir);
    return () => window.removeEventListener('ejf:abrir-cookies', abrir);
  }, []);

  const registrar = (categorias: PreferenciasCookies) => {
    salvarConsentimento(categorias);
    setPrefs(categorias);
    setMostrarBanner(false);
    setModalAberto(false);
  };

  const alternar = (id: CategoriaCookie, valor: boolean) =>
    setPrefs((p) => ({ ...p, [id]: valor }));

  if (!pronto) return null;

  return (
    <>
      {mostrarBanner && (
        <aside aria-label="Cookies" className="fixed inset-x-0 bottom-0 z-[60] p-2 sm:p-4">
          <div className="mx-auto flex max-w-5xl flex-col gap-2 rounded-2xl border bg-white p-3 text-xs text-slate-700 shadow-xl sm:p-4 sm:text-sm lg:flex-row lg:items-center lg:gap-6">
            <p className="flex-1">Usamos cookies essenciais e, com sua autorização, cookies de análise e marketing. <Link to="/politica-de-cookies" className="underline">Política de Cookies</Link></p>
            <div className="flex items-center justify-between gap-1 font-semibold sm:gap-3">
              <button className="min-h-10 flex-1 rounded-lg border border-teal-700 px-2 text-teal-800 sm:flex-none" onClick={() => registrar(PREFERENCIAS_PADRAO)}>Só essenciais</button>
              <button className="min-h-10 px-1 underline" onClick={() => setModalAberto(true)}>Gerenciar</button>
              <button className="min-h-10 flex-1 rounded-lg bg-teal-700 px-2 text-white sm:flex-none" onClick={() => registrar(TODAS_ACEITAS)}>Aceitar todos</button>
            </div>
          </div>
        </aside>
      )}

      <Dialog open={modalAberto} onOpenChange={setModalAberto}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-navy">Configurações de Cookies</DialogTitle>
            <DialogDescription>
              Escolha quais categorias deseja autorizar. Você pode alterar essa decisão a qualquer
              momento pelo rodapé do site.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {CATEGORIAS.map((cat) => (
              <div
                key={cat.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-mist p-4"
              >
                <div>
                  <p className="text-sm font-bold text-navy">{cat.titulo}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{cat.descricao}</p>
                </div>
                {cat.obrigatoria ? (
                  <span className="shrink-0 rounded-full bg-turquoise/10 px-3 py-1 text-[11px] font-semibold text-turquoise-dark">
                    Sempre ativos
                  </span>
                ) : (
                  <Switch
                    checked={prefs[cat.id]}
                    onCheckedChange={(v) => alternar(cat.id, v)}
                    aria-label={cat.titulo}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={() => registrar(prefs)}
              className="flex-1 rounded-full bg-navy text-white hover:bg-navy-dark"
            >
              Salvar preferências
            </Button>
            <Button
              onClick={() => registrar(TODAS_ACEITAS)}
              className="flex-1 rounded-full bg-turquoise text-white hover:bg-turquoise-dark"
            >
              Aceitar todos
            </Button>
            <Button
              variant="outline"
              onClick={() => registrar(PREFERENCIAS_PADRAO)}
              className="flex-1 rounded-full border-navy text-navy hover:bg-navy/5"
            >
              Rejeitar não necessários
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
