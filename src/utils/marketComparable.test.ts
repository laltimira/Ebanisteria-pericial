import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectComparableLanguage, normalizeComparableText, scoreComparable } from './marketComparable.ts';

const target = {
  typology: 'Taula auxiliar',
  materials: 'roure',
  style: 'modernista',
  period: 'principis segle XX',
  dimensions: '60x50x45 cm',
  condition: 'sense restaurar'
};

describe('similitud de testimonis', () => {
  it('descarta un bufet aparador com a comparable d’una taula auxiliar', () => {
    const score = scoreComparable(target, {
      title: 'Bufet aparador de roure modernista', description: 'Aparador de principis segle XX, 120x90x45 cm.',
      conditionCategory: 'raw', conditionLabel: 'Sense restaurar'
    });
    assert.equal(score.accepted, false);
    assert.equal(score.compatibleTypology, false);
    assert.match(score.reason, /tipologia funcional diferent/);
  });

  it('accepta anuncis reals descrits com a taula auxiliar quan hi ha prou evidència', () => {
    const score = scoreComparable(target, {
      title: 'Mesa auxiliar modernista de roble', description: 'Mesa auxiliar de principios del siglo XX, 60x50x45 cm, sin restaurar.',
      conditionCategory: 'raw', conditionLabel: 'Sin restaurar'
    });
    assert.equal(score.accepted, true);
    assert.ok(score.score >= score.threshold);
    assert.ok(score.evidenceCoverage >= 55);
  });

  it('exclou miniatures i mobles de casa de nines encara que el títol coincideixi amb la tipologia', () => {
    const score = scoreComparable({ typology: 'Aparador', materials: 'roure' }, {
      title: 'Aparador en miniatura per a casa de nines escala 1:12',
      description: 'Moble de fusta fet a mà per a una casa de nines.',
      conditionCategory: 'unknown', conditionLabel: 'Estat no verificat', dimensions: '11x7x3 cm'
    });
    assert.equal(score.accepted, false);
    assert.equal(score.scaleMismatch, true);
    assert.equal(score.compatibleTypology, false);
    assert.match(score.reason, /miniatura o un moble a escala/);
  });

  it('accepta la denominació velador si tipologia i material coincideixen encara que estil i data no constin a l’anunci', () => {
    const score = scoreComparable({
      typology: 'Taula auxiliar / Velador / Taula de suport',
      materials: 'roure',
      style: 'Provincial neoclàssic / Gustavià / Country Chic',
      period: 'Primer terç del segle XX o segle XIX rural'
    }, {
      title: 'Velador de roble',
      description: 'Mesa auxiliar de madera maciza.',
      conditionCategory: 'unknown',
      conditionLabel: 'Estat no verificat'
    });
    assert.equal(score.compatibleTypology, true);
    assert.equal(score.accepted, true);
    assert.ok(score.evidenceCoverage >= 55);
    assert.equal(score.factors.find((factor) => factor.name === 'estil')?.score, null);
    assert.equal(score.factors.find((factor) => factor.name === 'cronologia')?.score, null);
  });

  it('normalitza tipologies i materials entre català, castellà, anglès i francès', () => {
    for (const term of ['Taula auxiliar', 'Mesa auxiliar', 'Side table', "Table d’appoint"]) {
      assert.equal(scoreComparable({ typology: 'Taula auxiliar', materials: 'roure' }, {
        title: `${term} en roble`, description: '', conditionCategory: 'unknown', conditionLabel: 'No verificat'
      }).compatibleTypology, true, term);
    }
    assert.equal(normalizeComparableText('table d’appoint en chêne'), normalizeComparableText('taula auxiliar de roure'));
    assert.equal(detectComparableLanguage('mesa auxiliar de madera con cajones'), 'es');
  });
});
