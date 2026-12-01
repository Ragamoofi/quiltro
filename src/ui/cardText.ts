import { ARMAS } from '../data/armas.ts';
import { PICKUPS, RARITY } from '../data/balance.ts';
import { PILLAR_POINTS, pillarOf, pillarTier } from '../data/pilares.ts';
import { RASGOS } from '../data/rasgos.ts';
import { levelUp, type Build, type Offer } from '../game/build.ts';
import { t } from '../i18n/index.ts';

export interface CardText {
  title: string;
  /** "Nuevo" or "Nivel 2 → 3". */
  level: string;
  /** One line with the exact number. */
  effect: string;
  /** The small Chilean flavour text. */
  flavor: string;
  /** Icon animation name in the `icono` sprite. */
  icon: string;
}

export const LUCAS_CARD = 25;

const pct = (v: number): string => fmt(Math.round(v * 100));
/** Chilean number format with a decimal comma. */
const fmt = (v: number): string => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));

export interface PillarLine {
  /** "Aguante 3/3" */
  text: string;
  /** Palette char of the pillar. */
  color: string;
  /** Taking this card unlocks a pillar bonus. */
  unlocks: boolean;
}

/** For a trait card: which pillar it feeds and how far along it would be after taking it. */
export function pillarLine(offer: Offer, build: Build): PillarLine | null {
  if (offer.kind !== 'trait') return null;
  const pillar = pillarOf(offer.id);
  if (!pillar) return null;
  const before = build.pillarPoints(pillar.id);
  const after = before + 1;
  const next = PILLAR_POINTS.find((p) => after <= p) ?? PILLAR_POINTS[PILLAR_POINTS.length - 1] ?? after;
  return {
    text: t('efectos.pilarLinea', { pilar: t(`${pillar.i18n}.nombre`), n: Math.min(after, next), max: next }),
    color: pillar.color,
    unlocks: pillarTier(after) > pillarTier(before),
  };
}

/** Texts for a level-up card, with numbers already scaled by rarity. */
export function describe(offer: Offer): CardText {
  const mult = RARITY.find((r) => r.id === offer.rarity)?.mult ?? 1;
  if (offer.kind === 'heal') {
    return { title: t('ui.curar'), level: '', effect: t('ui.curarEfecto', { n: PICKUPS.moteConHuesillo.heal }), flavor: '', icon: 'laOnce' };
  }
  if (offer.kind === 'evolution') {
    return {
      title: t(`evoluciones.${offer.evolution}`),
      level: t('ui.evoluciona'),
      effect: t(`evolucionesEfecto.${offer.evolution}`),
      flavor: '',
      icon: offer.id,
    };
  }
  if (offer.kind === 'lucas') {
    return { title: t('ui.lucasCarta'), level: '', effect: t('ui.lucasEfecto', { n: LUCAS_CARD }), flavor: '', icon: 'choro' };
  }
  const level = offer.toLevel === 1 ? t('ui.nuevo') : t('ui.nivelDeA', { de: offer.toLevel - 1, a: offer.toLevel });

  if (offer.kind === 'weapon') {
    const def = ARMAS.find((a) => a.id === offer.id);
    if (!def) return { title: offer.id, level, effect: '', flavor: '', icon: 'guau' };
    const title = t(`${def.i18n}.nombre`);
    let effect: string;
    if (offer.toLevel === 1) {
      effect = t(`${def.i18n}.efecto`);
    } else if (def.id === 'guau') {
      effect = `${t('efectos.guauDamage', { n: 25 })}, ${t('efectos.guauCooldown', { n: '0,6' })}`;
    } else {
      const up = levelUp(def, offer.toLevel);
      const parts: string[] = [];
      if (up.count) parts.push(t('efectos.count', { n: up.count, unidad: t(`unidades.${def.id}`) }));
      if (up.bounces) parts.push(t('efectos.bounces', { n: up.bounces }));
      if (up.chains) parts.push(t('efectos.chains', { n: up.chains }));
      if (up.damageMult) parts.push(t('efectos.damage', { n: pct(up.damageMult) }));
      if (up.cooldownMult) parts.push(t('efectos.cooldown', { n: pct(up.cooldownMult) }));
      if (up.durationMult) parts.push(t('efectos.duration', { n: pct(up.durationMult) }));
      if (up.areaMult) parts.push(t('efectos.area', { n: pct(up.areaMult) }));
      effect = parts.join(', ');
    }
    const rar = RARITY.find((r) => r.id === offer.rarity);
    if (rar && rar.weaponDamage > 0) {
      const extras = [t('efectos.rarityBonus', { n: pct(rar.weaponDamage) })];
      if (rar.weaponCooldown < 0 && def.base.cooldown !== undefined) {
        extras.push(t('efectos.rarezaEspera', { n: pct(-rar.weaponCooldown) }));
      }
      if (rar.weaponExtra > 0 && (def.base.count !== undefined || def.base.chains !== undefined)) {
        extras.push(t('efectos.rarezaExtra'));
      }
      effect += ` ${extras.join(', ')}`;
    }
    return { title, level, effect, flavor: '', icon: def.id };
  }

  const def = RASGOS.find((r) => r.id === offer.id);
  if (!def) return { title: offer.id, level, effect: '', flavor: '', icon: 'olfato' };
  const p = def.perLevel;
  const parts: string[] = [];
  if (p.speedMult) parts.push(t('efectos.speedMult', { n: pct(p.speedMult * mult) }));
  if (p.armor) parts.push(t('efectos.armor', { n: Math.round(p.armor * mult) }));
  if (p.maxHp) parts.push(t('efectos.maxHp', { n: fmt(Math.round(p.maxHp * mult)) }));
  if (p.regen) parts.push(t('efectos.regen', { n: fmt(Math.round(p.regen * mult * 10) / 10) }));
  if (p.areaMult) parts.push(t('efectos.areaMult', { n: pct(p.areaMult * mult) }));
  if (p.damageMult) parts.push(t('efectos.damageMult', { n: pct(p.damageMult * mult) }));
  if (p.cooldownMult) parts.push(t('efectos.cooldownMult', { n: pct(p.cooldownMult * mult) }));
  if (p.pickupMult) parts.push(t('efectos.pickupMult', { n: pct(p.pickupMult * mult) }));
  if (p.critChance) parts.push(t('efectos.critChance', { n: pct(p.critChance * mult) }));
  if (p.killHaste) parts.push(t('efectos.killHaste', { n: pct(p.killHaste * mult) }));
  if (p.restRegen) parts.push(t('efectos.restRegen', { n: fmt(Math.round(p.restRegen * mult * 10) / 10) }));
  if (p.xpMult) parts.push(t('efectos.xpMult', { n: pct(p.xpMult * mult) }));
  if (p.bell) parts.push(t('efectos.bell'));
  if (p.foodHeal) parts.push(t('efectos.foodHeal', { n: Math.max(1, Math.round(1 / (p.foodHeal * mult))) }));
  if (p.shotArmor) parts.push(t('efectos.shotArmor', { n: pct(p.shotArmor * mult) }));
  if (p.critDamage) parts.push(t('efectos.critDamage', { n: pct(p.critDamage * mult) }));
  if (p.invulnerability) parts.push(t('efectos.invulnerability', { n: fmt(Math.round(p.invulnerability * mult * 10) / 10) }));
  if (p.knockMult) parts.push(t('efectos.knockMult', { n: pct(p.knockMult * mult) }));
  if (p.luck) parts.push(t('efectos.luck', { n: fmt(Math.round(p.luck * mult * 10) / 10) }));
  if (p.greed) parts.push(t('efectos.greed', { n: pct(p.greed * mult) }));
  if (p.curse) parts.push(t('efectos.curse', { n: pct(p.curse * mult) }));
  if (p.thorns) parts.push(t('efectos.thorns', { n: fmt(Math.round(p.thorns * mult)) }));
  if (p.disarm) parts.push(t('efectos.disarm', { n: pct(p.disarm * mult) }));
  if (p.durationMult) parts.push(t('efectos.durationMult', { n: pct(p.durationMult * mult) }));
  if (p.conservation) parts.push(t('efectos.conservation', { n: pct(p.conservation * mult) }));
  if (p.petsAtLevels) parts.push(p.petsAtLevels.includes(offer.toLevel) ? t('efectos.petsAhora') : t('efectos.pets'));
  if (p.projectilesAtLevels) {
    parts.push(
      p.projectilesAtLevels.includes(offer.toLevel) ? t('efectos.projectilesAhora') : t('efectos.projectiles'),
    );
  }
  return {
    title: t(`${def.i18n}.nombre`),
    level,
    effect: parts.join(', '),
    flavor: `"${t(`${def.i18n}.carta`)}"`,
    icon: def.id,
  };
}
