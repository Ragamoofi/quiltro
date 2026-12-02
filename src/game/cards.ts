import { CAJA, PICKUPS } from '../data/balance.ts';
import { segundoDoc } from '../data/oleadas.ts';
import { pillarOf, pillarTier } from '../data/pilares.ts';
import { t } from '../i18n/index.ts';
import { LUCAS_CARD, pillarLine } from '../ui/cardText.ts';
import type { Offer } from './build.ts';
import type { RunContext } from './context.ts';

/** Takes a card: heals, gives lucas or goes into the build. Returns the pillar that just woke up, if any. */
export function applyOffer(ctx: RunContext, offer: Offer): { title: string; text: string } | null {
  let woke: { title: string; text: string } | null = null;
  if (offer.kind === 'heal') ctx.player.heal(PICKUPS.moteConHuesillo.heal, ctx);
  else if (offer.kind === 'lucas') ctx.progress.lucas += LUCAS_CARD;
  else {
    const line = pillarLine(offer, ctx.build);
    ctx.build.apply(offer);
    if (line?.unlocks && offer.kind === 'trait') {
      const pillar = pillarOf(offer.id);
      const tier = pillar ? pillarTier(ctx.build.pillarPoints(pillar.id)) : 0;
      if (pillar && tier > 0) {
        woke = { title: t('efectos.pilarBono', { pilar: t(`${pillar.i18n}.nombre`) }), text: t(`${pillar.i18n}.bono${tier}`) };
      }
    }
  }
  ctx.refreshMods();
  return woke;
}

/** A card to put in place of a banished one (never one already on the table). */
export function replacementFor(ctx: RunContext, offers: readonly Offer[]): Offer {
  const taken = new Set(offers.map((o) => ('id' in o ? o.id : o.kind)));
  return (
    ctx.build
      .offers(ctx.rngCards, 6)
      .find((o) => !taken.has('id' in o ? o.id : o.kind)) ?? { kind: 'lucas', rarity: 'comun' }
  );
}

/** How many upgrades the next box gives: 5, then 3, each rolled × luck; otherwise 1. */
function boxSize(ctx: RunContext): 1 | 3 | 5 {
  const fixed = CAJA.primeras[ctx.chestsBefore + (ctx.stats.chests || 0)];
  if (fixed !== undefined) return fixed;
  if (ctx.rngCards.chance(Math.min(1, CAJA.chance5 * ctx.mods.luck))) return 5;
  return ctx.rngCards.chance(Math.min(1, CAJA.chance3 * ctx.mods.luck)) ? 3 : 1;
}

/**
 * Rolls and applies what comes out of the Caja del Almacén: upgrades of things already carried (an
 * evolution first, when its time has come), lucas, and bags of 25 when nothing is left to improve.
 */
export function rollCaja(ctx: RunContext): { rewards: Offer[]; evolution: ReturnType<RunContext['build']['evolutionReady']>; gold: number } {
  const size = boxSize(ctx);
  // Old checkpoints have no count yet.
  ctx.stats.chests = (ctx.stats.chests || 0) + 1;
  const rewards: Offer[] = [];
  // The document's times (10 minutes, 2 minutes) are in a 30-minute trip: here they scale with it.
  const docTime = segundoDoc(ctx.time, ctx.duracion);
  const canEvolve = docTime >= CAJA.evolucionDesde || docTime < CAJA.primerCofreHasta;
  const evo = canEvolve ? ctx.build.evolutionReady() : undefined;
  if (evo) {
    const offer: Offer = { kind: 'evolution', id: evo.weapon, evolution: evo.id, rarity: 'legendaria' };
    ctx.build.apply(offer);
    rewards.push(offer);
  }
  while (rewards.length < size) {
    const pool = ctx.build.upgradable();
    let offer: Offer;
    if (pool.length > 0) {
      offer = ctx.rngCards.pick(pool);
      ctx.build.apply(offer);
    } else {
      offer = { kind: 'lucas', rarity: 'comun' };
      ctx.progress.lucas += LUCAS_CARD;
    }
    rewards.push(offer);
  }
  const [lo, hi] = CAJA.oro[size];
  const gold = Math.round(ctx.rngCards.range(lo, hi) * (1 + ctx.mods.greed));
  ctx.progress.lucas += gold;
  ctx.refreshMods();
  return { rewards, evolution: evo, gold };
}
