import React, { useRef, useState } from 'react';
import { Printer, Download, Copy, ArrowLeft, Check, TrendingUp, DollarSign } from 'lucide-react';
import { AppraisalDossier } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';

interface OfficialDossierProps {
  dossier: AppraisalDossier;
  language: Language;
  onBackToInspection: () => void;
}

export const OfficialDossier: React.FC<OfficialDossierProps> = ({
  dossier,
  language,
  onBackToInspection
}) => {
  const t = TRANSLATIONS[language];
  const [copied, setCopied] = useState(false);
  const dossierRef = useRef<HTMLDivElement>(null);

  const expedienteId =
    dossier.expedienteNumero ||
    `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const fecha =
    dossier.fechaCreacion ||
    new Date().toLocaleDateString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(dossier, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Avaluacio-Inversio-${expedienteId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyText = () => {
    const inv = dossier.analisisInversion;
    const comissioEst = Math.round((inv?.precioVentaRealista || 0) * 0.08);
    const textReport = `
INFORME D'AVALUACIÓ I INVERSIÓ: ${dossier.identificacion.nombre}
Ref: ${expedienteId} | Data: ${fecha}
--------------------------------------------------------
1. IDENTIFICACIÓ I ESTIL
- Peça: ${dossier.identificacion.nombre}
- Tipologia: ${dossier.identificacion.tipologia}
- Estil: ${dossier.identificacion.estilo} (${dossier.identificacion.periodoEstimado})
- Origen: ${dossier.identificacion.origenGeografico}

2. VALORACIÓ D'INVERSIÓ (COMPRA - RESTAURACIÓ - VENDA)
- Veredicte: ${inv?.tituloVeredicto || 'Avaluat'}
- Preu de compra: ${inv?.precioCompraIngresado || 0} €
- Cost estimat restauració: ${inv?.costesRestauracionEstimados || 0} €
- Comissió plataforma venda (est. 8%): ~${comissioEst} €
- Preu de venda realista: ${inv?.precioVentaRealista || 0} €
- Marge net estimat: ${inv?.margenNetoEstimado || 0} €
- Retorn estimat (ROI): ${inv?.roiPorcentaje || 0} %

3. DIAGNÒSTIC I AUTENTICITAT
- Veredicte autenticitat: ${dossier.analisisAutenticidad.veredicto}
- Fets físics:
${dossier.hechosFisicos.map(h => `  * ${h.elemento}: ${h.descripcion}`).join('\n')}

4. DICTAMEN
"${dossier.resumenEjecutivo}"
--------------------------------------------------------
`;
    navigator.clipboard.writeText(textReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inv = dossier.analisisInversion;
  const comissioPlataforma = Math.round((inv?.precioVentaRealista || 0) * 0.08);
  const piecePhoto =
    dossier.clientMetadata?.mediaList?.[0]?.url ||
    dossier.clientMetadata?.mediaList?.[0]?.data ||
    (dossier as any).previewImage ||
    (dossier as any).images?.[0]?.url;

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <button
          onClick={onBackToInspection}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.btnBackToEvaluation}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium rounded-xl transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiat' : 'Copiar Text'}</span>
          </button>

          <button
            onClick={handleDownloadJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.btnDownloadJson}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.btnPrintReport}</span>
          </button>
        </div>
      </div>

      {/* Clean Minimalist White Document Canvas */}
      <div
        ref={dossierRef}
        className="dossier-print-container bg-white text-slate-900 p-8 sm:p-12 rounded-2xl shadow-xs border border-slate-200 max-w-4xl mx-auto space-y-8 font-sans"
      >
        {/* Header */}
        <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Ebanista Pericial • Avaluació d'inversió
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
              {dossier.identificacion.nombre}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {dossier.identificacion.estilo} ({dossier.identificacion.periodoEstimado}) • {dossier.identificacion.origenGeografico}
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-500 font-mono">
            <div>Ref: {expedienteId}</div>
            <div>Data: {fecha}</div>
          </div>
        </div>

        {/* Inspected Piece Visual Evidence Card */}
        {piecePhoto && (
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="w-48 h-36 shrink-0 bg-white rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center p-2">
              <img
                src={piecePhoto}
                alt={dossier.identificacion.nombre}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1 text-xs text-slate-600 flex-1">
              <div className="font-bold text-sm text-slate-900">{dossier.identificacion.nombre}</div>
              <div><strong className="text-slate-700">Estil i datació:</strong> {dossier.identificacion.estilo} ({dossier.identificacion.periodoEstimado})</div>
              <div><strong className="text-slate-700">Origen geogràfic:</strong> {dossier.identificacion.origenGeografico}</div>
              {dossier.clientMetadata?.dimensions && (
                <div><strong className="text-slate-700">Dimensions:</strong> {dossier.clientMetadata.dimensions.height} x {dossier.clientMetadata.dimensions.width} x {dossier.clientMetadata.dimensions.depth} cm</div>
              )}
              <div className="text-[11px] text-emerald-700 font-semibold pt-0.5">
                Certesa pericial: {dossier.identificacion.confianzaPorcentaje || 85}% ({dossier.identificacion.nivelCerteza || 'Alta'})
              </div>
            </div>
          </div>
        )}

        {/* Investment Verdict Box */}
        {inv && (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">Veredicte d'inversió</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono">
                Marge net: +{inv.margenNetoEstimado} € ({inv.roiPorcentaje}% ROI)
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {inv.explicacionVeredicto}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block">Compra</span>
                <strong className="font-mono">{inv.precioCompraIngresado} €</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Restauració est.</span>
                <strong className="font-mono">{inv.costesRestauracionEstimados} €</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Comissió venda (8%)</span>
                <strong className="font-mono text-slate-600">~{comissioPlataforma} €</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Venda realista</span>
                <strong className="font-mono text-emerald-700">{inv.precioVentaRealista} €</strong>
              </div>
            </div>
          </div>
        )}

        {/* Facts vs Hypotheses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              Fets físics observats
            </h3>
            <ul className="space-y-2 text-slate-600">
              {dossier.hechosFisicos.map((fact, idx) => (
                <li key={idx} className="pb-1.5 border-b border-slate-100 last:border-none">
                  <strong className="text-slate-800">{fact.elemento}:</strong> {fact.descripcion}
                  <div className="text-[10px] text-emerald-700 mt-0.5 font-medium">Indici: {fact.indicioTemporal}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              Hipòtesis de datació i taller
            </h3>
            <ul className="space-y-2 text-slate-600">
              {dossier.hipotesisFundamentadas.map((hypo, idx) => (
                <li key={idx} className="pb-1.5 border-b border-slate-100 last:border-none">
                  <div className="font-semibold text-slate-800">{hypo.afirmacion}</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{hypo.razonamiento}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Restoration and Warnings */}
        <div className="space-y-2 text-xs">
          <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            Pautes de restauració i advertències
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 text-slate-600">
              <strong className="text-slate-800">Protocol recomanat:</strong>
              <ul className="list-disc list-inside space-y-1">
                {dossier.estadoYRestauracion.protocoloRecomendado.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1 text-rose-900">
              <strong className="font-semibold">Què NO fer mai:</strong>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                {dossier.estadoYRestauracion.advertenciasQueEvitar.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer sign off */}
        <div className="pt-6 border-t border-slate-200 text-xs text-slate-400 flex justify-between items-center">
          <div>Generat amb Ebanista Pericial • Avaluació personal d'inversió</div>
          <div>Ref: {expedienteId}</div>
        </div>
      </div>
    </div>
  );
};
