/**
 * The General's avatar against the troops' rule (queue item 55, T-R4; Track POLISH job 11): FACES' three sample looks
 * (the creator ids of `S/faces/tr4/looks.json`) at the sizes the game shows them, every skin tint, every starter
 * part on one head, the six emotes and the three moods. `?dev=1#avatarstyle`. The rendered references are FACES'
 * (`S/faces/tr4/*_300.png`); boards compose them beside this page.
 */
import type { AvatarSlot, BaseEmoteId } from '@/contracts';
import { AvatarLookView, loadWearableArt, type ResolvedLook } from '@/ui/components/Avatar';
import { EmoteHead } from '@/ui/components/avatar/EmoteHead';
import { avatar as AVATAR } from '@/content/raw/avatar';
import { starterParts } from '@/ui/components/avatar/look';
import { TINTS } from '@/ui/components/avatar/palette';

export const title = 'Avatar style (T-R4)';

const SAMPLES: { id: string; look: ResolvedLook }[] = [
  {
    id: 'a_ranger',
    look: {
      parts: { face: 'face_oval', eyes: 'eyes_almond', brows: 'brows_arched', nose: 'nose_long', mouth: 'mouth_smirk', hair: 'hair_ponytail', facialHair: 'beard_stubble', headwear: 'hat_ranger_hat', top: 'top_vest', accessory: 'acc_none', background: 'bg_sky' },
      tints: { skin: 2, hair: 3, eyes: 2, cloth: 5 },
    },
  },
  {
    id: 'b_gunner',
    look: {
      parts: { face: 'face_square', eyes: 'eyes_sharp', brows: 'brows_determined', nose: 'nose_wide', mouth: 'mouth_grin', hair: 'hair_crop', facialHair: 'beard_full', headwear: 'hat_olive_helmet', top: 'top_padded', accessory: 'acc_none', background: 'bg_sky' },
      tints: { skin: 5, hair: 6, eyes: 1, cloth: 6 },
    },
  },
  {
    id: 'c_piper',
    look: {
      parts: { face: 'face_heart', eyes: 'eyes_bright', brows: 'brows_raised', nose: 'nose_small', mouth: 'mouth_smile', hair: 'hair_bun', facialHair: 'beard_none', headwear: 'hat_headband', top: 'top_tunic', accessory: 'acc_none', background: 'bg_sky' },
      tints: { skin: 7, hair: 0, eyes: 0, cloth: 2 },
    },
  },
];

const BASE: ResolvedLook = {
  parts: { face: 'face_round', eyes: 'eyes_bright', brows: 'brows_raised', nose: 'nose_button', mouth: 'mouth_smile', hair: 'hair_crop', facialHair: 'beard_none', headwear: 'hat_none', top: 'top_tunic', accessory: 'acc_none', background: 'bg_slate' },
  tints: { skin: 3, hair: 2, eyes: 0, cloth: 1 },
};

const with_ = (slot: AvatarSlot, id: string, base: ResolvedLook = BASE): ResolvedLook => ({ ...base, parts: { ...base.parts, [slot]: id } });

const EMOTES: BaseEmoteId[] = ['laugh', 'salute', 'cry', 'angry', 'thumbsUp', 'gg'];

const row = { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' as const, marginBottom: '10px' };
const tag = { width: '86px', fontSize: '11px', color: '#c3bcae' };
const cap = (t: string) => <div style={{ fontSize: '10px', color: '#8f98aa', textAlign: 'center' as const }}>{t}</div>;

function Cell(p: { children: preact.ComponentChildren; label?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
      {p.children}
      {p.label ? cap(p.label) : null}
    </div>
  );
}

export default function Page() {
  void loadWearableArt();
  const sections: [string, AvatarSlot][] = [
    ['eyes', 'eyes'],
    ['brows', 'brows'],
    ['nose', 'nose'],
    ['mouth', 'mouth'],
    ['face', 'face'],
    ['hair', 'hair'],
    ['facial hair', 'facialHair'],
    ['headwear', 'headwear'],
    ['top', 'top'],
  ];
  return (
    <div style={{ background: '#1c2029', color: '#f4efe4', font: '12px sans-serif', padding: '12px', minHeight: '100vh' }} data-testid="avatarstyle">
      <section data-testid="as-samples">
        {SAMPLES.map((s) => (
          <div key={s.id} style={row}>
            <div style={tag}>{s.id}</div>
            <AvatarLookView look={s.look} size={150} crop="bust" />
            <AvatarLookView look={s.look} size={96} crop="bust" />
            <AvatarLookView look={s.look} size={64} crop="head" />
            <AvatarLookView look={s.look} size={64} crop="head" ring="iron" />
            <AvatarLookView look={s.look} size={32} crop="head" class="as-round" />
            <AvatarLookView look={s.look} size={26} crop="head" class="as-round" />
          </div>
        ))}
      </section>
      <section data-testid="as-tones">
        {TINTS.skin.map((hex, i) => {
          const look = { ...BASE, tints: { ...BASE.tints, skin: i } };
          return (
            <div key={hex} style={row}>
              <div style={tag}>{`skin ${i} ${hex}`}</div>
              <AvatarLookView look={look} size={150} crop="bust" />
              <AvatarLookView look={look} size={64} crop="head" />
              <AvatarLookView look={look} size={26} crop="head" class="as-round" />
            </div>
          );
        })}
      </section>
      <section data-testid="as-skins" style={row}>
        <div style={tag}>skin tints</div>
        {TINTS.skin.map((hex, i) => (
          <Cell key={hex} label={`${i} ${hex}`}>
            <AvatarLookView look={{ ...BASE, tints: { ...BASE.tints, skin: i } }} size={64} crop="head" />
          </Cell>
        ))}
      </section>
      {sections.map(([name, slot]) => (
        <section key={slot} data-testid={`as-${slot}`} style={row}>
          <div style={tag}>{name}</div>
          {starterParts(slot).map((id) => (
            <Cell key={id} label={id.replace(/^[a-z]+_/, '')}>
              <AvatarLookView look={with_(slot, id)} size={slot === 'top' ? 96 : 72} crop={slot === 'top' ? 'bust' : 'head'} />
            </Cell>
          ))}
        </section>
      ))}
      {(['headwear', 'top', 'accessory', 'hair', 'facialHair'] as const).map((slot) => (
        <section key={`w${slot}`} data-testid={`as-w-${slot}`} style={row}>
          <div style={tag}>all {slot}</div>
          {AVATAR.parts
            .filter((x) => x.slot === slot && x.rarity !== 'starter')
            .map((x) => (
              <Cell key={x.id} label={x.id.replace(/^[a-z]+_/, '')}>
                <AvatarLookView look={with_(slot, x.id)} size={slot === 'top' || slot === 'accessory' ? 80 : 64} crop={slot === 'top' || slot === 'accessory' ? 'bust' : 'head'} />
              </Cell>
            ))}
        </section>
      ))}
      <section data-testid="as-emotes" style={row}>
        <div style={tag}>emotes</div>
        {EMOTES.map((e) => (
          <Cell key={e} label={e}>
            <EmoteHead look={SAMPLES[2]!.look} emote={e} size={72} still />
          </Cell>
        ))}
        {EMOTES.map((e) => (
          <Cell key={`b${e}`} label={e}>
            <EmoteHead look={SAMPLES[1]!.look} emote={e} size={40} still />
          </Cell>
        ))}
      </section>
      <section data-testid="as-moods" style={row}>
        <div style={tag}>moods</div>
        {(['neutral', 'cheer', 'determined', 'wry'] as const).map((m) => (
          <Cell key={m} label={m}>
            <AvatarLookView look={SAMPLES[0]!.look} size={96} crop="bust" mood={m} />
          </Cell>
        ))}
      </section>
      <style>{'.as-round { border-radius: 50%; overflow: hidden; }'}</style>
    </div>
  );
}
