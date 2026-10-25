import React, { useRef, useState } from 'react';
import { Printer, Download, Copy, ArrowLeft, Check, TrendingUp, DollarSign, Video, FileText, ExternalLink, BookOpen } from 'lucide-react';
import { AppraisalDossier } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { getTutorialsForIndication } from '../utils/workshopTutorials.ts';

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
    downloadAnchor.setAttribute('download', `Guia-Restauracio-${expedienteId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyText = () => {
    const inv = dossier.analisisInversion;
    const comissioEst = Math.round((inv?.precioVentaRealista || 0) * 0.08);
    const textReport = `
GUIA DEL MOBLE I PLA DE RESTAURACIÓ: ${dossier.identificacion.nombre}
Ref: ${expedienteId} | Data: ${fecha}
--------------------------------------------------------
1. IDENTIFICACIÓ I ESTIL
- Moble: ${dossier.identificacion.nombre}
- Tipologia: ${dossier.identificacion.tipologia}
- Estil: ${dossier.identificacion.estilo} (${dossier.identificacion.periodoEstimado})
- Origen: ${dossier.identificacion.origenGeografico}

2. COSTOS, RESTAURACIÓ I VALORACIÓ
- Resum: ${inv?.tituloVeredicto || 'Moble avaluat'}
- Preu de compra / adquisició: ${inv?.precioCompraIngresado || 0} €
- Cost de materials i restauració: ${inv?.costesRestauracionEstimados || 0} €
- Comissió plataforma venda (si es ven, ~8%): ~${comissioEst} €
- Preu de venda o valor recuperat: ${inv?.precioVentaRealista || 0} €
- Estalvi o benefici net estimat: ${inv?.margenNetoEstimado || 0} €

3. DETALLS CONSTRUCTIUS I FUSTA
- Estat general: ${dossier.analisisAutenticidad.veredicto}
- Característiques observades:
${dossier.hechosFisicos.map(h => `  * ${h.elemento}: ${h.descripcion}`).join('\n')}

4. CONSELLS I RECOMANACIONS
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
              Reviu Mobles • Guia de restauració i taller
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
                Identificació d'estil: {dossier.identificacion.confianzaPorcentaje || 85}% ({dossier.identificacion.nivelCerteza || 'Alta'})
              </div>
            </div>
          </div>
        )}

        {/* Investment Verdict Box */}
        {inv && (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">Estimació econòmica i potencial</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono">
                Marge o estalvi: +{inv.margenNetoEstimado} €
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
                <span className="text-slate-400 text-[10px] block">Valor recuperat</span>
                <strong className="font-mono text-emerald-700">{inv.precioVentaRealista} €</strong>
              </div>
            </div>
          </div>
        )}

        {/* Facts vs Hypotheses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              Detalls constructius i fusta
            </h3>
            <ul className="space-y-2 text-slate-600">
              {dossier.hechosFisicos.map((fact, idx) => (
                <li key={idx} className="pb-1.5 border-b border-slate-100 last:border-none">
                  <strong className="text-slate-800">{fact.elemento}:</strong> {fact.descripcion}
                  <div className="text-[10px] text-emerald-700 mt-0.5 font-medium">Observació: {fact.indicioTemporal}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              Context d'època i estil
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
        <div className="space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1 flex items-center justify-between">
            <span>Pautes de restauració i advertències</span>
            <span className="text-[10px] text-amber-600 font-semibold lowercase flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              <span>tutorials en vídeo i PDF adjunts</span>
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-2 text-slate-600">
              <strong className="text-slate-800 block text-xs">Passos recomanats de taller:</strong>
              <div className="space-y-2">
                {dossier.estadoYRestauracion.protocoloRecomendado.map((p, i) => {
                  const tutorials = getTutorialsForIndication(p);
                  return (
                    <div key={i} className="p-2.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-1.5">
                      <div className="flex items-start gap-2">
                        <span className="w-4 h-4 rounded-full bg-amber-500/15 text-amber-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-slate-800 text-xs font-medium leading-relaxed">{p}</span>
                      </div>

                      {tutorials && tutorials.length > 0 && (
                        <div className="pl-6 pt-1 flex flex-col gap-1.5 border-t border-slate-200/60 mt-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Tutorials recomanats (Vídeo o PDF):
                          </span>
                          <div className="flex flex-col gap-1">
                            {tutorials.map((tut, tIdx) => (
                              <a
                                key={tIdx}
                                href={tut.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 hover:border-amber-500 hover:text-amber-800 transition-colors shadow-2xs group"
                                title={tut.description || tut.title}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {tut.type === 'video' ? (
                                    <Video className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                  ) : (
                                    <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                  )}
                                  <span className="font-semibold truncate">{tut.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
                                  <span className="px-1 py-0.2 rounded font-mono font-bold bg-slate-100 text-slate-600">
                                    {tut.language === 'ca' ? 'CAT' : 'ES'}
                                  </span>
                                  {tut.durationOrPages && (
                                    <span className="text-slate-400 font-mono">({tut.durationOrPages})</span>
                                  )}
                                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-amber-600" />
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-rose-900 sticky top-2">
              <strong className="font-semibold block text-xs">Què NO fer mai:</strong>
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
          <div>Generat amb Reviu Mobles • Guia de restauració i upcycling</div>
          <div>Ref: {expedienteId}</div>
        </div>
      </div>
    </div>
  );
};
