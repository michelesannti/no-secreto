"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface PerfilEstudoDetalhe {
  nome: string;
  instagram: string;
  email: string;
  estudosConcluidos: number;
  diariosRegistrados: number;
  ultimoEstudo?: string | null;
}

interface ConteudoCreatorDetalhe {
  nome: string;
  instagram: string;
  email: string;
  conteudosTotal: number;
  conteudosInstagram: number;
  ultimoConteudo?: string | null;
  tiposFormatos?: string;
}

interface RelatoriosData {
  tipoRelatorio?: "semanal" | "quinzenal" | "mensal";
  periodo?: string;
  dataInicio?: string;
  dataFim?: string;
  mesSelecionado?: string; // Formato YYYY-MM
  instagram: {
    seguidores: number | "";
    visitasPerfil: number | "";
    cliquesBio: number | "";
  };
  tiktok: {
    seguidores: number | "";
    visitasPerfil: number | "";
  };
  whatsapp: {
    dados?: number | "";
    acesso?: number | "";
    briefing?: number | "";
    afiliacao?: number | "";
    integrada?: number | "";
    story?: number | "";
    conteudo?: number | "";
    pausa?: number | "";
    inativa?: number | "";
    lead?: number | "";
  };
  supabase: {
    estudosConcluidos: number | "";
    detalheCreators?: PerfilEstudoDetalhe[];
    detalheClientes?: PerfilEstudoDetalhe[];
    detalheConteudosCreators?: ConteudoCreatorDetalhe[];
  };
  cakto: {
    vendas: number | "";
    vendasAbandonadas: number | "";
    vendasAfiliadas: number | "";
  };
}

const CHEVRON_CREME_SVG = `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%23f9f5e9' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")`;
const CHEVRON_MARROM_SVG = `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2370412d' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")`;

const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function SeletorTipoCustomizado({
  valor,
  onChange,
}: {
  valor: "semanal" | "quinzenal" | "mensal";
  onChange: (novoTipo: "semanal" | "quinzenal" | "mensal") => void;
}) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const opcoes: { id: "semanal" | "quinzenal" | "mensal"; label: string }[] = [
    { id: "semanal", label: "Semanal" },
    { id: "quinzenal", label: "Quinzenal" },
    { id: "mensal", label: "Mensal" },
  ];

  const labelAtual = opcoes.find((o) => o.id === valor)?.label || "Semanal";

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        style={{
          backgroundImage: CHEVRON_CREME_SVG,
          backgroundPosition: "right 0.5rem center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "1.25em 1.25em",
        }}
        className="w-full bg-[#70412d] border border-[#70412d] rounded-xl pl-3 pr-8 py-2 text-sm font-medium text-[#f9f5e9] text-center focus:outline-none shadow-sm active:scale-95 transition"
      >
        <span className="block text-center">{labelAtual}</span>
      </button>

      {aberto && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-[#f9f5e9] border border-[#e9d5bb] rounded-2xl p-1.5 shadow-xl space-y-1">
          {opcoes.map((item) => {
            const ehSelecionado = item.id === valor;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.id);
                  setAberto(false);
                }}
                className={`w-full text-center py-2 px-3 rounded-xl text-sm transition ${
                  ehSelecionado
                    ? "bg-[#70412d] text-[#f9f5e9] font-medium shadow-sm"
                    : "text-[#70412d] hover:bg-[#efe2cc]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SeletorCalendarioVisual({
  valorIso,
  hojeIso,
  onSelecionarData,
}: {
  valorIso: string;
  hojeIso: string;
  onSelecionarData: (dataIso: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const partesValor = (valorIso || hojeIso).split("-");
  const [anoVisual, setAnoVisual] = useState(parseInt(partesValor[0]));
  const [mesVisual, setMesVisual] = useState(parseInt(partesValor[1]) - 1);

  const partesHoje = hojeIso.split("-");
  const anoAtual = parseInt(partesHoje[0]);
  const mesAtual = parseInt(partesHoje[1]) - 1;

  useEffect(() => {
    const p = (valorIso || hojeIso).split("-");
    setAnoVisual(parseInt(p[0]));
    setMesVisual(parseInt(p[1]) - 1);
  }, [valorIso, hojeIso]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatarPtBr = (iso: string) => {
    if (!iso) return "";
    const [a, m, d] = iso.split("-");
    return `${d}/${m}/${a}`;
  };

  const primeiroDiaSemana = new Date(anoVisual, mesVisual, 1).getDay();
  const totalDiasMes = new Date(anoVisual, mesVisual + 1, 0).getDate();

  const naoPodeAvancar =
    anoVisual > anoAtual || (anoVisual === anoAtual && mesVisual >= mesAtual);

  const mudarMes = (delta: number) => {
    if (delta > 0 && naoPodeAvancar) return;

    let novoMes = mesVisual + delta;
    let novoAno = anoVisual;
    if (novoMes < 0) {
      novoMes = 11;
      novoAno--;
    } else if (novoMes > 11) {
      novoMes = 0;
      novoAno++;
    }

    if (novoAno > anoAtual || (novoAno === anoAtual && novoMes > mesAtual)) {
      return;
    }

    setMesVisual(novoMes);
    setAnoVisual(novoAno);
  };

  const diasGrade = [];
  for (let i = 0; i < primeiroDiaSemana; i++) {
    diasGrade.push(null);
  }
  for (let d = 1; d <= totalDiasMes; d++) {
    diasGrade.push(d);
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        style={{
          backgroundImage: CHEVRON_MARROM_SVG,
          backgroundPosition: "right 0.5rem center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "1.25em 1.25em",
        }}
        className="w-full bg-white border border-[#E9D5BB] rounded-xl pl-3 pr-8 py-2 text-xs text-[#70412d] font-bold text-center font-mono focus:outline-none shadow-sm active:scale-95 transition"
      >
        <span className="block text-center">{formatarPtBr(valorIso || hojeIso)}</span>
      </button>

      {aberto && (
        <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-[#f9f5e9] border border-[#e9d5bb] rounded-2xl p-3 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#e9d5bb] pb-2 text-xs font-bold text-[#70412d]">
            <button
              type="button"
              onClick={() => mudarMes(-1)}
              className="p-1 hover:bg-[#efe2cc] rounded-lg transition"
            >
              <svg className="w-3.5 h-3.5 fill-[#70412d]" viewBox="0 0 24 24">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
              </svg>
            </button>
            <span className="capitalize">
              {NOMES_MESES[mesVisual]} {anoVisual}
            </span>
            <button
              type="button"
              disabled={naoPodeAvancar}
              onClick={() => mudarMes(1)}
              className={`p-1 rounded-lg transition ${
                naoPodeAvancar
                  ? "opacity-30 cursor-not-allowed"
                  : "hover:bg-[#efe2cc]"
              }`}
            >
              <svg className="w-3.5 h-3.5 fill-[#70412d]" viewBox="0 0 24 24">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#70412d]/60">
            <span>DOM</span>
            <span>SEG</span>
            <span>TER</span>
            <span>QUA</span>
            <span>QUI</span>
            <span>SEX</span>
            <span>SÁB</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold">
            {diasGrade.map((dia, idx) => {
              if (dia === null) {
                return <div key={`empty-${idx}`} />;
              }

              const mesStr = String(mesVisual + 1).padStart(2, "0");
              const diaStr = String(dia).padStart(2, "0");
              const dataLoopIso = `${anoVisual}-${mesStr}-${diaStr}`;

              const ehFuturo = dataLoopIso > hojeIso;
              const ehSelecionado = dataLoopIso === valorIso;

              return (
                <button
                  key={dataLoopIso}
                  type="button"
                  disabled={ehFuturo}
                  onClick={() => {
                    onSelecionarData(dataLoopIso);
                    setAberto(false);
                  }}
                  className={`py-1.5 rounded-lg text-[11px] transition font-mono ${
                    ehSelecionado
                      ? "bg-[#70412d] text-[#f9f5e9] shadow-sm"
                      : ehFuturo
                      ? "text-gray-300 cursor-not-allowed opacity-40"
                      : "text-[#70412d] hover:bg-[#efe2cc]"
                  }`}
                >
                  {dia}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SeletorMesVisual({
  valorMesIso,
  maxMesIso,
  onSelecionarMes,
}: {
  valorMesIso: string; // Formato YYYY-MM
  maxMesIso: string;   // Limite máximo permitido (mês anterior ao atual, YYYY-MM)
  onSelecionarMes: (novoMesIso: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const partesValor = valorMesIso.split("-");
  const [anoVisual, setAnoVisual] = useState(parseInt(partesValor[0]));

  const partesMax = maxMesIso.split("-");
  const anoMax = parseInt(partesMax[0]);

  useEffect(() => {
    const p = valorMesIso.split("-");
    setAnoVisual(parseInt(p[0]));
  }, [valorMesIso]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatarLabelMes = (ym: string) => {
    const [a, m] = ym.split("-");
    const nome = NOMES_MESES[parseInt(m, 10) - 1] || "";
    return `${nome} / ${a}`;
  };

  const naoPodeAvancarAno = anoVisual >= anoMax;

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        style={{
          backgroundImage: CHEVRON_MARROM_SVG,
          backgroundPosition: "right 0.5rem center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "1.25em 1.25em",
        }}
        className="w-full bg-white border border-[#E9D5BB] rounded-xl pl-3 pr-8 py-2 text-xs text-[#70412d] font-bold text-center uppercase tracking-wider focus:outline-none shadow-sm active:scale-95 transition"
      >
        <span className="block text-center">{formatarLabelMes(valorMesIso)}</span>
      </button>

      {aberto && (
        <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-[#f9f5e9] border border-[#e9d5bb] rounded-2xl p-3 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#e9d5bb] pb-2 text-xs font-bold text-[#70412d]">
            <button
              type="button"
              onClick={() => setAnoVisual((prev) => prev - 1)}
              className="p-1 hover:bg-[#efe2cc] rounded-lg transition"
            >
              <svg className="w-3.5 h-3.5 fill-[#70412d]" viewBox="0 0 24 24">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
              </svg>
            </button>
            <span>{anoVisual}</span>
            <button
              type="button"
              disabled={naoPodeAvancarAno}
              onClick={() => !naoPodeAvancarAno && setAnoVisual((prev) => prev + 1)}
              className={`p-1 rounded-lg transition ${
                naoPodeAvancarAno
                  ? "opacity-30 cursor-not-allowed"
                  : "hover:bg-[#efe2cc]"
              }`}
            >
              <svg className="w-3.5 h-3.5 fill-[#70412d]" viewBox="0 0 24 24">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-bold">
            {NOMES_MESES.map((nomeMes, idx) => {
              const mesStr = String(idx + 1).padStart(2, "0");
              const ymLoop = `${anoVisual}-${mesStr}`;
              const ehFuturoOuAtual = ymLoop > maxMesIso;
              const ehSelecionado = ymLoop === valorMesIso;

              return (
                <button
                  key={ymLoop}
                  type="button"
                  disabled={ehFuturoOuAtual}
                  onClick={() => {
                    onSelecionarMes(ymLoop);
                    setAberto(false);
                  }}
                  className={`py-2 px-1 rounded-lg text-[11px] transition ${
                    ehSelecionado
                      ? "bg-[#70412d] text-[#f9f5e9] shadow-sm"
                      : ehFuturoOuAtual
                      ? "text-gray-300 cursor-not-allowed opacity-40"
                      : "text-[#70412d] hover:bg-[#efe2cc]"
                  }`}
                >
                  {nomeMes.slice(0, 3).toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminRelatoriosPage() {
  const formatarDataIso = (d: Date) => {
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  };

  const formatarDataPtBr = (strIso: string) => {
    if (!strIso) return "-";
    const partes = strIso.split("T")[0].split("-");
    if (partes.length === 3) {
      const [ano, mes, dia] = partes;
      return `${dia}/${mes}/${ano}`;
    }
    return strIso;
  };

  const formatarDataCurtaPtBr = (strIso: string) => {
    if (!strIso) return "-";
    const partes = strIso.split("T")[0].split("-");
    if (partes.length === 3) {
      const [, mes, dia] = partes;
      return `${dia}/${mes}`;
    }
    return strIso;
  };

  const calcularIntervaloPorTipo = (strFimIso: string, tipo: "semanal" | "quinzenal") => {
    const partes = strFimIso.split("-");
    const dataFimObj = new Date(parseInt(partes[0]), parseInt(partes[1]) - 1, parseInt(partes[2]));
    
    const diasSubtrair = tipo === "semanal" ? 7 : 14;
    const dataInicioObj = new Date(dataFimObj);
    dataInicioObj.setDate(dataFimObj.getDate() - diasSubtrair);

    const strInicioIso = formatarDataIso(dataInicioObj);
    const periodoTexto = `${formatarDataPtBr(strInicioIso)} a ${formatarDataPtBr(strFimIso)}`;

    return { strInicioIso, periodoTexto };
  };

  const formatarMesAnoTexto = (ym: string) => {
    const [a, m] = ym.split("-");
    const nome = NOMES_MESES[parseInt(m, 10) - 1] || "";
    return `${nome} / ${a}`;
  };

  const obterIntervaloMesIso = (ym: string) => {
    const [anoStr, mesStr] = ym.split("-");
    const ano = parseInt(anoStr, 10);
    const mes = parseInt(mesStr, 10);
    const inicio = `${anoStr}-${mesStr}-01`;
    const ultimoDiaObj = new Date(ano, mes, 0);
    const fim = formatarDataIso(ultimoDiaObj);
    return { inicio, fim };
  };

  const hoje = new Date();
  const hojeIso = formatarDataIso(hoje);
  const initialFim = hojeIso;
  const { strInicioIso: initialInicio, periodoTexto: initialPeriodoSemanal } = calcularIntervaloPorTipo(initialFim, "semanal");

  const dataMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const mesAnteriorIso = `${dataMesAnterior.getFullYear()}-${String(dataMesAnterior.getMonth() + 1).padStart(2, "0")}`;

  const [data, setData] = useState<RelatoriosData>({
    tipoRelatorio: "semanal",
    periodo: initialPeriodoSemanal,
    dataInicio: initialInicio,
    dataFim: initialFim,
    mesSelecionado: mesAnteriorIso,
    instagram: { seguidores: "", visitasPerfil: "", cliquesBio: "" },
    tiktok: { seguidores: "", visitasPerfil: "" },
    whatsapp: {
      dados: "",
      acesso: "",
      briefing: "",
      afiliacao: "",
      integrada: "",
      story: "",
      conteudo: "",
      pausa: "",
      inativa: "",
      lead: "",
    },
    supabase: {
      estudosConcluidos: "",
      detalheCreators: [],
      detalheClientes: [],
      detalheConteudosCreators: [],
    },
    cakto: { vendas: "", vendasAbandonadas: "", vendasAfiliadas: "" },
  });

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  const carregarDadosAPI = async (tipo: "semanal" | "quinzenal" | "mensal", inicio: string, fim: string) => {
    setLoading(true);
    try {
      let queryUrl = `/api/admin/relatorios?tipo=${tipo}`;
      if (inicio && fim) {
        queryUrl += `&inicio=${inicio}&fim=${fim}`;
      }

      const res = await fetch(queryUrl);
      const contentType = res.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        console.warn(`Aviso: API retornou status ${res.status} sem JSON.`);
        return;
      }

      const json = await res.json();
      if (res.ok && json) {
        setData((prev) => ({
          ...prev,
          ...json,
          tipoRelatorio: tipo,
          dataFim: fim || prev.dataFim,
          dataInicio: inicio || prev.dataInicio,
          instagram: {
            seguidores: json.instagram?.seguidores ?? "",
            visitasPerfil: json.instagram?.visitasPerfil ?? "",
            cliquesBio: json.instagram?.cliquesBio ?? "",
          },
          tiktok: {
            seguidores: json.tiktok?.seguidores || "",
            visitasPerfil: json.tiktok?.visitasPerfil || "",
          },
          whatsapp: json.whatsapp || prev.whatsapp,
          supabase: {
            estudosConcluidos: json.supabase?.estudosConcluidos ?? prev.supabase.estudosConcluidos,
            detalheCreators: json.supabase?.detalheCreators || [],
            detalheClientes: json.supabase?.detalheClientes || [],
            detalheConteudosCreators: json.supabase?.detalheConteudosCreators || [],
          },
          cakto: json.cakto || prev.cakto,
        }));
      }
    } catch (err) {
      console.error("Erro na busca dos relatórios:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const hojeObj = new Date();
    const hojeStr = formatarDataIso(hojeObj);
    const { strInicioIso } = calcularIntervaloPorTipo(hojeStr, "semanal");
    carregarDadosAPI("semanal", strInicioIso, hojeStr);
  }, []);

  const handleChange = (
    secao: keyof RelatoriosData,
    campo: string,
    valor: any
  ) => {
    if (secao === "tipoRelatorio") {
      const novoTipo = valor as "semanal" | "quinzenal" | "mensal";
      if (novoTipo === "semanal" || novoTipo === "quinzenal") {
        const fimBase = hojeIso;
        const { strInicioIso, periodoTexto } = calcularIntervaloPorTipo(fimBase, novoTipo);
        setData((prev) => ({
          ...prev,
          tipoRelatorio: novoTipo,
          dataInicio: strInicioIso,
          dataFim: fimBase,
          periodo: periodoTexto,
        }));
        carregarDadosAPI(novoTipo, strInicioIso, fimBase);
      } else {
        const mesAlvo = data.mesSelecionado || mesAnteriorIso;
        const { inicio, fim } = obterIntervaloMesIso(mesAlvo);
        setData((prev) => ({
          ...prev,
          tipoRelatorio: "mensal",
          mesSelecionado: mesAlvo,
          dataInicio: inicio,
          dataFim: fim,
          periodo: formatarMesAnoTexto(mesAlvo),
        }));
        carregarDadosAPI("mensal", inicio, fim);
      }
      return;
    }

    if (secao === "mesSelecionado") {
      const novoMesIso = valor as string;
      const { inicio, fim } = obterIntervaloMesIso(novoMesIso);
      setData((prev) => ({
        ...prev,
        mesSelecionado: novoMesIso,
        dataInicio: inicio,
        dataFim: fim,
        periodo: formatarMesAnoTexto(novoMesIso),
      }));
      carregarDadosAPI("mensal", inicio, fim);
      return;
    }

    if (secao === "dataFim") {
      let novoFimIso = valor;
      if (!novoFimIso || novoFimIso > hojeIso) {
        novoFimIso = hojeIso;
      }

      const tipoAtual = data.tipoRelatorio === "quinzenal" ? "quinzenal" : "semanal";
      const { strInicioIso, periodoTexto } = calcularIntervaloPorTipo(novoFimIso, tipoAtual);
      
      setData((prev) => ({
        ...prev,
        dataFim: novoFimIso,
        dataInicio: strInicioIso,
        periodo: periodoTexto,
      }));

      carregarDadosAPI(tipoAtual, strInicioIso, novoFimIso);
      return;
    }

    if (secao === "periodo") {
      setData((prev) => ({
        ...prev,
        periodo: valor,
      }));
      return;
    }

    const num = valor === "" ? "" : parseInt(valor, 10) || 0;
    setData((prev) => ({
      ...prev,
      [secao]: {
        ...(prev[secao] as any),
        [campo]: num,
      },
    }));
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    setSalvando(true);

    try {
      const res = await fetch("/api/admin/relatorios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Erro de comunicação com a API (rota não encontrada).");
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Erro ao salvar relatório.");

      setMensagem({ tipo: "sucesso", texto: "Relatório salvo com sucesso 🤎" });
    } catch (err: any) {
      setMensagem({ tipo: "erro", texto: err.message || "Erro ao salvar dados." });
    } finally {
      setSalvando(false);
    }
  };

  const mesAtualNome = new Date()
    .toLocaleDateString("pt-BR", { month: "long" })
    .toUpperCase();

  const inputSemSetinhasClass = "w-full bg-white border border-[#E9D5BB] rounded-xl px-3 py-2 text-sm text-[#70412d] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-center";
  
  const inputInstagramPreenchidoClass = "w-full bg-[#E9D5BB]/40 border border-[#E9D5BB] rounded-xl px-3 py-2 text-sm text-[#70412d]/80 font-medium focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-center opacity-80 cursor-default";

  const camposWhatsapp: { key: keyof RelatoriosData["whatsapp"]; label: string }[] = [
    { key: "dados", label: "Dados" },
    { key: "acesso", label: "Acesso" },
    { key: "briefing", label: "Briefing" },
    { key: "afiliacao", label: "Afiliação" },
    { key: "integrada", label: "Integrada" },
    { key: "story", label: "Story" },
    { key: "conteudo", label: "Conteúdo" },
    { key: "pausa", label: "Pausa" },
    { key: "inativa", label: "Inativa" },
    { key: "lead", label: "Lead" },
  ];

  const renderTabelaEstudos = (lista: PerfilEstudoDetalhe[] | undefined, mensagemVazia: string, tituloColuna: string, isCreator: boolean) => {
    if (!lista || lista.length === 0) {
      return (
        <p className="text-xs text-center text-[#70412d]/60 italic py-4">
          {mensagemVazia}
        </p>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#e9d5bb] text-[#70412d]/80 uppercase tracking-wider font-bold text-[10px] sm:text-xs">
              <th className="py-2 px-1.5 sm:px-3">{tituloColuna}</th>
              <th className="py-2 px-1.5 sm:px-3 text-center">Estudos/Diários</th>
              <th className="py-2 px-1.5 sm:px-3 text-center">Último</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9d5bb]/60">
            {lista.map((c, i) => {
              const temInstagram = isCreator && c.instagram && c.instagram.trim() !== "";
              const temEmail = !isCreator && c.email && c.email.trim() !== "";

              return (
                <tr key={i} className="hover:bg-[#efe2cc]/80 transition">
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3">
                    <div className="font-medium text-[#70412d] text-[11px] sm:text-xs leading-tight">{c.nome || "Sem Nome"}</div>
                    {temInstagram && (
                      <div className="text-[10px] sm:text-[11px] text-[#70412d]/70">
                        {`@${c.instagram.replace("@", "")}`}
                      </div>
                    )}
                    {temEmail && (
                      <div className="text-[10px] sm:text-[11px] text-[#70412d]/70 truncate max-w-[130px] sm:max-w-[200px]" title={c.email}>
                        {c.email}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3 text-center font-bold text-[#70412d] bg-[#e9d5bb]/40 rounded-lg font-mono text-[11px] sm:text-xs whitespace-nowrap">
                    {c.estudosConcluidos} / {c.diariosRegistrados}
                  </td>
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3 text-center text-[#70412d]/80 font-mono text-[11px] sm:text-xs whitespace-nowrap">
                    {c.ultimoEstudo ? formatarDataCurtaPtBr(c.ultimoEstudo) : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderTabelaConteudosCreators = (lista: ConteudoCreatorDetalhe[] | undefined) => {
    if (!lista || lista.length === 0) {
      return (
        <p className="text-xs text-center text-[#70412d]/60 italic py-4">
          Nenhuma criadora cadastrada.
        </p>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#e9d5bb] text-[#70412d]/80 uppercase tracking-wider font-bold text-[10px] sm:text-xs">
              <th className="py-2 px-1.5 sm:px-3">Creator</th>
              <th className="py-2 px-1.5 sm:px-3 text-center">Total / Instagram</th>
              <th className="py-2 px-1.5 sm:px-3 text-center">Último</th>
              <th className="py-2 px-1.5 sm:px-3">Tipos / Formatos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9d5bb]/60">
            {lista.map((c, i) => {
              const temInstagram = c.instagram && c.instagram.trim() !== "";
              return (
                <tr key={i} className="hover:bg-[#efe2cc]/80 transition">
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3">
                    <div className="font-medium text-[#70412d] text-[11px] sm:text-xs leading-tight">
                      {c.nome || "Sem Nome"}
                    </div>
                    {temInstagram && (
                      <div className="text-[10px] sm:text-[11px] text-[#70412d]/70">
                        {`@${c.instagram.replace("@", "")}`}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3 text-center font-bold text-[#70412d] bg-[#e9d5bb]/40 rounded-lg font-mono text-[11px] sm:text-xs whitespace-nowrap">
                    {c.conteudosTotal} / {c.conteudosInstagram}
                  </td>
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3 text-center text-[#70412d]/80 font-mono text-[11px] sm:text-xs whitespace-nowrap">
                    {c.ultimoConteudo ? formatarDataCurtaPtBr(c.ultimoConteudo) : "-"}
                  </td>
                  <td className="py-2 px-1.5 sm:py-2.5 sm:px-3 text-[#70412d]/80 text-[10px] sm:text-xs">
                    <span className="line-clamp-2" title={c.tiposFormatos || "-"}>
                      {c.tiposFormatos || "-"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f9f5e9] text-[#70412d] px-4 py-8 md:px-6 md:py-10 selection:bg-[#e9d5bb]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="text-center space-y-3">
          <img
            src="/logo.webp"
            alt="No Secreto"
            className="w-20 h-20 mx-auto object-contain"
          />
          <div>
            <h1 className="text-2xl font-serif tracking-wide text-[#70412d] font-bold">
              Relatórios
            </h1>
            <div className="w-12 h-[2px] bg-[#e9d5bb] mt-2 mx-auto"></div>
          </div>

          <div className="flex justify-center gap-2 pt-4">
            <Link
              href="/admin/metricas"
              className="px-6 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition bg-[#efe2cc]/60 text-[#70412d]/70 hover:bg-[#efe2cc]"
            >
              📊 Métricas
            </Link>
            <Link
              href="/admin/relatorios"
              className="px-6 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition bg-[#70412d] text-[#f9f5e9] shadow-sm"
            >
              📋 Relatórios
            </Link>
          </div>
        </div>

        <form onSubmit={handleSalvar} className="space-y-8">
          
          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <SeletorTipoCustomizado
                  valor={data.tipoRelatorio || "semanal"}
                  onChange={(novoTipo) => handleChange("tipoRelatorio", "", novoTipo)}
                />
              </div>

              {data.tipoRelatorio === "semanal" || data.tipoRelatorio === "quinzenal" ? (
                <div className="flex items-center gap-2">
                  <div className="w-full bg-[#E9D5BB]/40 border border-[#E9D5BB] rounded-xl px-2 py-2 text-xs text-[#70412d]/80 font-medium text-center font-mono opacity-80 cursor-default">
                    {formatarDataPtBr(data.dataInicio || initialInicio)}
                  </div>

                  <span className="text-xs font-bold text-[#70412d]/80 uppercase shrink-0">
                    até
                  </span>

                  <SeletorCalendarioVisual
                    valorIso={data.dataFim || initialFim}
                    hojeIso={hojeIso}
                    onSelecionarData={(novaIso) => handleChange("dataFim", "", novaIso)}
                  />
                </div>
              ) : (
                <div>
                  <SeletorMesVisual
                    valorMesIso={data.mesSelecionado || mesAnteriorIso}
                    maxMesIso={mesAnteriorIso}
                    onSelecionarMes={(novoMesIso) => handleChange("mesSelecionado", "", novoMesIso)}
                  />
                </div>
              )}
            </div>
          </div>

          {loading && (
            <p className="text-xs text-center text-[#70412d]/60 italic font-serif py-2">
              Atualizando dados do período...
            </p>
          )}

          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="border-b border-[#e9d5bb] pb-2 text-center">
              <span className="text-sm font-bold tracking-wider uppercase text-[#70412d]">
                REDES SOCIAIS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-6 items-start divide-x divide-[#e9d5bb]">
              <div className="space-y-3 pr-1 sm:pr-2">
                <span className="text-xs font-bold text-[#70412d]/90 uppercase block text-center border-b border-[#E9D5BB]/60 pb-1.5 min-h-[48px] flex items-center justify-center">
                  INSTAGRAM
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                      Seguidores
                    </label>
                    <input
                      type="number"
                      value={data.instagram.seguidores}
                      onChange={(e) => handleChange("instagram", "seguidores", e.target.value)}
                      className={inputInstagramPreenchidoClass}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                      Visitas ao Perfil
                    </label>
                    <input
                      type="number"
                      value={data.instagram.visitasPerfil}
                      onChange={(e) => handleChange("instagram", "visitasPerfil", e.target.value)}
                      className={inputInstagramPreenchidoClass}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                      Cliques na Bio
                    </label>
                    <input
                      type="number"
                      value={data.instagram.cliquesBio}
                      onChange={(e) => handleChange("instagram", "cliquesBio", e.target.value)}
                      className={inputInstagramPreenchidoClass}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pl-2 sm:pl-6">
                <span className="text-xs font-bold text-[#70412d]/90 uppercase block text-center border-b border-[#E9D5BB]/60 pb-1.5 min-h-[48px] flex items-center justify-center">
                  TIKTOK
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                      Seguidores
                    </label>
                    <input
                      type="number"
                      value={data.tiktok.seguidores}
                      onChange={(e) => handleChange("tiktok", "seguidores", e.target.value)}
                      className={inputSemSetinhasClass}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                      Visitas ao Perfil
                    </label>
                    <input
                      type="number"
                      value={data.tiktok.visitasPerfil}
                      onChange={(e) => handleChange("tiktok", "visitasPerfil", e.target.value)}
                      className={inputSemSetinhasClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="border-b border-[#e9d5bb] pb-2 text-center">
              <span className="text-sm font-bold tracking-wider uppercase text-[#70412d]">
                WHATSAPP
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 items-end">
              {camposWhatsapp.map((campo) => (
                <div key={campo.key} className="flex flex-col">
                  <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center min-h-[32px] flex items-center justify-center">
                    {campo.label}
                  </label>
                  <input
                    type="number"
                    value={data.whatsapp?.[campo.key] ?? ""}
                    onChange={(e) => handleChange("whatsapp", campo.key, e.target.value)}
                    className={inputSemSetinhasClass}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-3 sm:p-5 shadow-sm space-y-6">
            <div className="border-b border-[#e9d5bb] pb-2 text-center">
              <span className="text-sm font-bold tracking-wider uppercase text-[#70412d]">
                ESTUDOS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-6 items-start divide-x divide-[#e9d5bb]">
              <div className="space-y-3 pr-1 sm:pr-2">
                {renderTabelaEstudos(
                  data.supabase.detalheCreators,
                  "Nenhuma criadora cadastrada.",
                  "Creators",
                  true
                )}
              </div>

              <div className="space-y-3 pl-2 sm:pl-6">
                {renderTabelaEstudos(
                  data.supabase.detalheClientes,
                  "Nenhuma cliente pagante cadastrada.",
                  "Clientes",
                  false
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="border-b border-[#e9d5bb] pb-2 text-center">
              <span className="text-sm font-bold tracking-wider uppercase text-[#70412d]">
                CONTEÚDOS
              </span>
            </div>

            <div>
              {renderTabelaConteudosCreators(data.supabase.detalheConteudosCreators)}
            </div>
          </div>

          <div className="bg-[#efe2cc]/60 border border-[#e9d5bb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="border-b border-[#e9d5bb] pb-2 text-center">
              <span className="text-sm font-bold tracking-wider uppercase text-[#70412d]">
                VENDAS ({data.tipoRelatorio === "mensal" ? formatarMesAnoTexto(data.mesSelecionado || mesAnteriorIso).toUpperCase() : mesAtualNome})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center">Vendas</label>
                <input
                  type="number"
                  value={data?.cakto?.vendas ?? ""}
                  onChange={(e) => handleChange("cakto", "vendas", e.target.value)}
                  className={inputSemSetinhasClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center">Vendas Abandonadas</label>
                <input
                  type="number"
                  value={data?.cakto?.vendasAbandonadas ?? ""}
                  onChange={(e) => handleChange("cakto", "vendasAbandonadas", e.target.value)}
                  className={inputSemSetinhasClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#70412d]/80 uppercase block mb-1 text-center">Vendas Afiliadas</label>
                <input
                  type="number"
                  value={data?.cakto?.vendasAfiliadas ?? ""}
                  onChange={(e) => handleChange("cakto", "vendasAfiliadas", e.target.value)}
                  className={inputSemSetinhasClass}
                />
              </div>
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              type="submit"
              disabled={salvando}
              className="px-8 py-3 rounded-full bg-[#70412d] text-[#f9f5e9] text-sm font-medium tracking-wide transition shadow-md hover:bg-[#5c3524] disabled:opacity-80"
            >
              {salvando ? "Salvando..." : "Salvar Relatório"}
            </button>
          </div>

          {mensagem && (
            <p className={`text-sm text-center font-medium ${
              mensagem.tipo === "sucesso" ? "text-[#70412d]" : "text-[#9b2c2c]"
            }`}>
              {mensagem.texto}
            </p>
          )}
        </form>

      </div>
    </div>
  );
} 