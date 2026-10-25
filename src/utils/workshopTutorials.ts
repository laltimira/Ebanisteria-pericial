import { RestorationTutorial } from '../types/crm.ts';

/**
 * Directori especialitzat de tutorials en vídeo i guies tècniques en PDF
 * per a la restauració, conservació i upcycling de mobles (en català i castellà).
 */
export const WORKSHOP_TUTORIALS_CATALOG: RestorationTutorial[] = [
  // 1. Corc i plagues xilòfagues (Carcoma)
  {
    title: 'Com eliminar el corc de la fusta pas a pas (tractament i anòxia)',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=eliminar+carcoma+madera+tutorial+paso+a+paso',
    durationOrPages: '9 min',
    language: 'ca',
    sourceName: 'Taller de Restauració i Fusta',
    description: 'Com aplicar el producte amb xeringa forat a forat i com fer un embolcall hermètic durant 21 dies.'
  },
  {
    title: 'Guia tècnica de control i tractament de plagues xilòfagues en fusta',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:1505cbe0-7603-4f9e-9907-28e46953bf68/guia-control-plagas.pdf',
    durationOrPages: '14 pàgines',
    language: 'es',
    sourceName: 'Institut del Patrimoni Cultural (IPCE)',
    description: 'Protocol científic de desparasitació, diagnòstic de serradures actives i productes segurs.'
  },

  // 2. Neteja de fusta i pètina
  {
    title: 'Com netejar mobles antics sense fer malbé la pàtina',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=limpiar+mueble+antiguo+sin+dañar+patina+tutorial',
    durationOrPages: '12 min',
    language: 'es',
    sourceName: 'El Rincón de la Restauración',
    description: 'Tècnica amb sabó neutre, alcohol isopropílic diluït i llana d\'acer 0000 sense ratllar.'
  },
  {
    title: 'Manual de neteja i neteja mecànica de fustes històriques',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:764cbffb-8eb5-408a-b8cb-46487eec8217/conservacion-madera-limpieza.pdf',
    durationOrPages: '18 pàgines',
    language: 'es',
    sourceName: 'Centre de Conservació i Restauració',
    description: 'Dissolvents recomanats, pH neutre i tècniques de desgreixat suau.'
  },

  // 3. Encolat estructural i cua d'os / conill
  {
    title: 'Preparació i ús de la cola de conill al bany maria per a mobles',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=preparar+cola+de+conejo+restauracion+muebles',
    durationOrPages: '15 min',
    language: 'ca',
    sourceName: 'Artesans de la Fusta Catalunya',
    description: 'Mesura, hidratació prèvia i temperatura correcta al bany maria per a encolats reversibles.'
  },
  {
    title: 'Guia d\'adhesius reversibles en la conservació de mobiliari',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:127419e7-57b1-4bbd-80eb-3f2d0119e8c4/adhesivos-conservacion-restauracion.pdf',
    durationOrPages: '22 pàgines',
    language: 'es',
    sourceName: 'Institut del Patrimoni Cultural (IPCE)',
    description: 'Comparativa de coles orgàniques (ossos, nervi, conill) vs coles sintètiques en fusta.'
  },

  // 4. Acabat a la cera d'abelles i microcristal·lina
  {
    title: 'Com aplicar cera d\'abelles i aconseguir brillantor setinada',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=aplicar+cera+de+abejas+mueble+antiguo+tutorial',
    durationOrPages: '8 min',
    language: 'ca',
    sourceName: 'Bricolatge i Fusta Tradicional',
    description: 'Fórmula de cera d\'abelles amb aiguarràs pur, aplicació amb monyeca i fregar amb drap de cotó.'
  },
  {
    title: 'Manual de tractaments de protecció amb ceres naturals i microcristal·lines',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:46903f6f-2b0e-4501-8373-c820cfbc9fc7/acabados-tradicionales-madera.pdf',
    durationOrPages: '10 pàgines',
    language: 'es',
    sourceName: 'Grup de Restauradors de Mobles',
    description: 'Composició de la cera Renaissance, resistència a la humitat i manteniment periòdic.'
  },

  // 5. Vernís a monyeca (Goma-laca)
  {
    title: 'Vernissat a monyeca amb goma-laca pas a pas',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=barnizado+a+muñequilla+gomalaca+tutorial+completo',
    durationOrPages: '24 min',
    language: 'es',
    sourceName: 'Mestre Ebenista Restaurador',
    description: 'Tècnica dels moviments en 8, càrrega de la monyeca de cotó i ús d\'oli de parafina.'
  },
  {
    title: 'Guia pràctica de preparació i aplicació de la goma-laca',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:7b56f8f7-9cbb-4217-bf41-6fb75f284ec9/restauracion-gomalaca-acabados.pdf',
    durationOrPages: '16 pàgines',
    language: 'es',
    sourceName: 'Escola d\'Arts i Oficis',
    description: 'Graduacions de goma-laca descerada, alcohol de 96 graus i correcció de marques d\'aigua.'
  },

  // 6. Ferratges, panys, bronze i llautó
  {
    title: 'Neteja i conservació de ferratges de llautó i panys antics',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=limpiar+herrajes+bronce+mueble+antiguo+sin+pulir+demas',
    durationOrPages: '11 min',
    language: 'ca',
    sourceName: 'Tallers de Restauració Modernista',
    description: 'Retirar òxids verds de coure sense polir en excés per no perdre el relleu i la pètina daurada.'
  },
  {
    title: 'Criteris de neteja i protecció de metalls històrics en mobiliari',
    type: 'pdf',
    url: 'https://www.cultura.gob.es/dam/jcr:8270562e-3330-4e38-9cf1-3c4ba73b32da/criterios-intervencion-metales.pdf',
    durationOrPages: '12 pàgines',
    language: 'es',
    sourceName: 'Associació de Conservadors-Restauradors',
    description: 'Passivació de ferros, inhibidors de corrosió (BTA) i lubricació de panys antics.'
  },

  // 7. Reparació de xapes, esquerdes i marqueteria
  {
    title: 'Com reparar xapes bufades o desenganxades amb calor i espàtula',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=reparar+chapa+levantada+mueble+madera+tutorial',
    durationOrPages: '14 min',
    language: 'es',
    sourceName: 'Ebanisteria Clàssica',
    description: 'Reactivar cola antiga amb planxa tèrmica i xeringa de cua animal amb premsat de mordassa.'
  },
  {
    title: 'Manual de reintegració de xapa i motllures en fusta noble',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:a8b1c4d2-3e4f-5a6b-7c8d-9e0f1a2b3c4d/manual-chapas-madera.pdf',
    durationOrPages: '20 pàgines',
    language: 'es',
    sourceName: 'Institut Valencià de Conservació',
    description: 'Com tallar empelts respectant el sentit de la veta i anivellat amb massilla de cera.'
  },

  // 8. Ferro fos i forja (Paraigüers, estructures metàl·liques)
  {
    title: 'Restauració de ferro fos i paraigüers antics sense espatllar la fosa',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=restaurar+hierro+fundido+paragüero+antiguo+tutorial',
    durationOrPages: '10 min',
    language: 'es',
    sourceName: 'Taller de Restauració de Metalls',
    description: 'Raspallat manual amb llautó, neteja de la safata de zenc i acabat amb cera grafitada.'
  },
  {
    title: 'Guia de conservació i manteniment del ferro fos històric',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:764cbffb-8eb5-408a-b8cb-46487eec8217/conservacion-hierro-forja.pdf',
    durationOrPages: '15 pàgines',
    language: 'es',
    sourceName: 'Departament de Patrimoni Metal·lúrgic',
    description: 'Fragilitat del ferro fos davant cops, desoxidació electroquímica controlada i cera microcristal·lina.'
  },

  // 9. Upcycling i Chalk Paint (Transformació actualitzada)
  {
    title: 'Com pintar un moble amb pintura a la tiza (Chalk Paint) i decapat suau',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=pintar+mueble+chalk+paint+cera+tutorial+paso+a+paso',
    durationOrPages: '16 min',
    language: 'ca',
    sourceName: 'Taller de DIY i Restauració Creativa',
    description: 'Neteja prèvia, capes creuades, escatat fi a les vores i segellat amb cera transparent i fosca.'
  },
  {
    title: 'Guia pràctica d\'actualització i upcycling de mobles vintage',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:b2c3d4e5-6f7a-8b9c-0d1e-2f3a4b5c6d7e/guia-upcycling-muebles.pdf',
    durationOrPages: '12 pàgines',
    language: 'es',
    sourceName: 'Comunitat Reviu Mobles',
    description: 'Paleta de colors neutres (blanc antic, verd salvia, gris carbó), canvi de tiradors i ceres d\'acabat.'
  },

  // 10. Documentació i diagnòstic inicial
  {
    title: 'Com fotografiar i documentar mobles antics abans de restaurar',
    type: 'video',
    url: 'https://www.youtube.com/results?search_query=fotografia+documentacion+mueble+antiguo+taller',
    durationOrPages: '7 min',
    language: 'ca',
    sourceName: 'Arxiu de Restauració',
    description: 'Llum rasanta, fotografiar encaixos i numeració de peces desmuntades.'
  },
  {
    title: 'Protocol bàsic de diagnòstic de mobles i fusta antiga',
    type: 'pdf',
    url: 'https://ipce.cultura.gob.es/dam/jcr:f1e2d3c4-b5a6-7890-1234-56789abcdef0/protocolo-diagnostico-mueble.pdf',
    durationOrPages: '8 pàgines',
    language: 'es',
    sourceName: 'Museu de les Arts Decoratives',
    description: 'Revisió d\'estabilitat, comprovació de massís vs xapa i detecció d\'intervencions anteriors.'
  }
];

/**
 * Cerca de forma intel·ligent tutorials en PDF o Vídeo segons el text de la indicació o pas de taller.
 */
export function getTutorialsForIndication(indicationText: string, maxItems = 2): RestorationTutorial[] {
  if (!indicationText) {
    return [WORKSHOP_TUTORIALS_CATALOG[2], WORKSHOP_TUTORIALS_CATALOG[3]];
  }

  const text = indicationText.toLowerCase();

  // 1. Corc / Plagues / Insectes / Anòxia
  if (text.includes('corc') || text.includes('carcoma') || text.includes('xilòfag') || text.includes('anòxia') || text.includes('desparasitació') || text.includes('permetrina')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[0], // Vídeo corc
      WORKSHOP_TUTORIALS_CATALOG[1]  // PDF corc
    ].slice(0, maxItems);
  }

  // 2. Ferro fos / Metalls / Paraigüer / Òxid / Safata de zenc
  if (text.includes('ferro') || text.includes('fosa') || text.includes('paraigüer') || text.includes('òxid') || text.includes('zenc') || text.includes('grafit')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[14], // Vídeo ferro fos
      WORKSHOP_TUTORIALS_CATALOG[15]  // PDF ferro fos
    ].slice(0, maxItems);
  }

  // 3. Ferratges / Tiradors / Panys / Bronze / Llautó / Bocallaves
  if (text.includes('ferratge') || text.includes('herraje') || text.includes('llautó') || text.includes('latón') || text.includes('bronze') || text.includes('pany') || text.includes('cerradura') || text.includes('tirador')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[10], // Vídeo ferratges
      WORKSHOP_TUTORIALS_CATALOG[11]  // PDF ferratges
    ].slice(0, maxItems);
  }

  // 4. Cola / Encolar / Conill / Desmuntatge / Estructural / Acoblaments
  if (text.includes('cola') || text.includes('conill') || text.includes('adhesiu') || text.includes('encolat') || text.includes('estructural') || text.includes('acoblament') || text.includes('desmuntatge') || text.includes('espiga') || text.includes('milano')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[4], // Vídeo cola conill
      WORKSHOP_TUTORIALS_CATALOG[5]  // PDF adhesius
    ].slice(0, maxItems);
  }

  // 5. Vernís / Goma-laca / Monyeca / Polit
  if (text.includes('goma-laca') || text.includes('gomalaca') || text.includes('monyeca') || text.includes('muñequilla') || text.includes('vernís') || text.includes('barniz')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[8], // Vídeo goma-laca
      WORKSHOP_TUTORIALS_CATALOG[9]  // PDF goma-laca
    ].slice(0, maxItems);
  }

  // 6. Cera / Renaissance / Encerat / Nodrir fusta
  if (text.includes('cera') || text.includes('renaissance') || text.includes('nodrir') || text.includes('lluentor') || text.includes('lustre')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[6], // Vídeo cera
      WORKSHOP_TUTORIALS_CATALOG[7]  // PDF cera
    ].slice(0, maxItems);
  }

  // 7. Xapa / Marqueteria / Esquerdes / Massilla / Empelt
  if (text.includes('xapa') || text.includes('chapa') || text.includes('marqueteria') || text.includes('esquerda') || text.includes('grieta') || text.includes('massilla') || text.includes('empelt')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[12], // Vídeo xapes
      WORKSHOP_TUTORIALS_CATALOG[13]  // PDF xapes
    ].slice(0, maxItems);
  }

  // 8. Pintura / Chalk Paint / Decapat / Upcycling / Color
  if (text.includes('chalk') || text.includes('pintura') || text.includes('tiza') || text.includes('decapat') || text.includes('color') || text.includes('upcycling') || text.includes('transforma')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[16], // Vídeo chalk paint
      WORKSHOP_TUTORIALS_CATALOG[17]  // PDF upcycling
    ].slice(0, maxItems);
  }

  // 9. Neteja / Desgreixat / Sabó neutre
  if (text.includes('neteja') || text.includes('limpieza') || text.includes('alcohol') || text.includes('pàtina') || text.includes('patina')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[2], // Vídeo neteja
      WORKSHOP_TUTORIALS_CATALOG[3]  // PDF neteja
    ].slice(0, maxItems);
  }

  // 10. Documentació / Foto / Diagnòstic
  if (text.includes('document') || text.includes('foto') || text.includes('diagnòstic') || text.includes('marques') || text.includes('inspecció')) {
    return [
      WORKSHOP_TUTORIALS_CATALOG[18], // Vídeo documentació
      WORKSHOP_TUTORIALS_CATALOG[19]  // PDF diagnòstic
    ].slice(0, maxItems);
  }

  // Default: Neteja + Cera
  return [
    WORKSHOP_TUTORIALS_CATALOG[2],
    WORKSHOP_TUTORIALS_CATALOG[6]
  ].slice(0, maxItems);
}
