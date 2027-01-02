import { motion, useTransform, easeInOut, easeOut } from 'motion/react';
import { Check, ChevronDown, KeyRound, MousePointer2, Plus, Server, ShieldCheck, X } from 'lucide-react';
import { translate } from '@/lib/site';
import { hosts, HostIcon } from '../Hosts';
import { type Scrub, type StoryProps, fraction, transferStart } from './timeline';
import { Press, Typing } from './Typing';

export function NewHostAction({ lang, progress }: StoryProps) {
  const t = translate(lang);
  const x = useTransform(progress, [1.4, 2.64], ['-420%', '0%'], { ease: easeOut });
  const y = useTransform(progress, [1.4, 2.64], ['520%', '0%'], { ease: easeOut });
  const opacity = useTransform(progress, [1.34, 1.96, 2.9, 3.26], [0, 1, 1, 0]);
  const scale = useTransform(progress, [2.54, 2.8, 3], [1, .91, 1]);
  return (
    <motion.div className="new-host-action" style={{ scale }}>
      <Plus/>{t('Nuevo host', 'New host')}
      <Press progress={progress} at={2.78}/>
      <motion.div className="mouse-tip" style={{ x, y, opacity }}><MousePointer2/></motion.div>
    </motion.div>
  );
}

function HostFields({ lang, progress }: StoryProps) {
  const t = translate(lang);
  const host = hosts[0];
  const identity = useTransform(progress, [5.58, 5.86], [0, 1]);
  const identityY = useTransform(progress, [5.58, 5.86], ['25%', '0%']);
  const opacity = useTransform(progress, [5.28, 5.6, 6.84, 7.1], [0, 1, 1, 0]);
  const x = useTransform(progress, [5.28, 5.82, 6.42], ['-330%', '325%', '0%'], { ease: easeInOut });
  const y = useTransform(progress, [5.28, 5.82, 6.42], ['-485%', '-262%', '0%'], { ease: easeInOut });
  const scale = useTransform(progress, [6.36, 6.62, 6.88], [1, .947, 1]);
  const activeName = useTransform(progress, [3.4, 3.7, 4.66, 4.8], [0, 1, 1, 0]);
  const activeAddress = useTransform(progress, [4.66, 4.8, 5.56, 5.76], [0, 1, 1, 0]);
  return (
    <div className="host-fields">
      <div className="sheet-title"><Server/>{t('Añadir servidor', 'Add server')}<X/></div>
      <div className="sheet-label">{t('Nombre', 'Name')}</div>
      <div className="sheet-input name-input">
        <motion.i style={{ opacity: activeName }}/><HostIcon kind={host.kind}/>
        <Typing progress={progress} value={host.name} from={3.6} to={4.66} until={4.8}/>
      </div>
      <div className="sheet-split">
        <div>
          <div className="sheet-label">{t('Dirección','Address')}</div>
          <div className="sheet-input address-input"><motion.i style={{ opacity: activeAddress }}/>
            <Typing progress={progress} value={host.address} from={4.8} to={5.58} until={5.72}/>
          </div>
        </div>
        <div><div className="sheet-label">{t('Puerto', 'Port')}</div><div className="sheet-input">22</div></div>
      </div>
      <div className="sheet-label">{t('Identidad SSH', 'SSH identity')}</div>
      <div className="sheet-input">
        <motion.span className="identity-value" style={{ opacity: identity, y: identityY }}><KeyRound/>ops <em>Ed25519</em></motion.span>
        <ChevronDown/>
      </div>
      <motion.div className="sheet-save" style={{ scale }}>
        <Check/>{t('Guardar servidor', 'Save server')}
        <Press progress={progress} at={6.62}/>
        <motion.div className="mouse-tip" style={{ opacity, x, y }}><MousePointer2/></motion.div>
      </motion.div>
    </div>
  );
}

const ciphertext = [
  '6f1a 8b72 c134 fa89 a64d 2b3f 85ea 1ab9', '204f 9301 2c79 ad4f de57 86f8 fc11 3ade',
  '718c 24a5 3be4 8a29 5fcd e951 c751 06da', 'ffa3 d450 3dbe c072 0591 352c 4425 a63e',
  '2b0f e66d 18f4 ad0d c49e 5429 c85a c104', 'f2fa 98cb c65f 2c78 da43 921b e08f 1869',
].join('\n');

function VaultLock({ progress }: Scrub) {
  const rotate = useTransform(progress, [6.76, 10, 14.72], [-148, 0, 90]);
  const ring = useTransform(progress, [7.2, 9.88], [0, 1]);
  const shackle = useTransform(progress, [8.64, 9.22], ['-11%', '0%']);
  const scale = useTransform(progress, [6.98, 8.92, 9.3, 9.96, transferStart], [.55, 1.03, .945, 1, .9]);
  const flash = useTransform(progress, [8.6, 9.34, 10.52], [0, 1, 0]);
  return (
    <motion.div className="vault-lock" style={{ scale }}>
      <motion.i style={{ opacity: flash }}/>
      <motion.svg className="vault-dial" viewBox="0 0 200 200" style={{ rotate }}>
        <circle cx="100" cy="100" r="96" strokeDasharray="1 5.28" opacity=".48" strokeWidth="5"/>
        <circle cx="100" cy="100" r="85" strokeDasharray="77 15 8 35" opacity=".75" strokeWidth="1.5"/>
        <circle cx="100" cy="100" r="75" strokeWidth="3" opacity=".19"/>
        <motion.circle cx="100" cy="100" r="75" strokeWidth="3.5" strokeLinecap="round" style={{ pathLength: ring }}/>
      </motion.svg>
      <svg viewBox="0 0 100 100" className="vault-glyph">
        <defs>
          <linearGradient id="lock-metal" x2="0.76" y2="1">
            <stop stopColor="#e2fff4"/><stop offset=".48" stopColor="#6effce"/><stop offset="1" stopColor="#19bcb7"/>
          </linearGradient>
        </defs>
        <motion.path d="M31 49V34a19 19 0 0 1 38 0v16" fill="none" stroke="url(#lock-metal)" strokeWidth="8" strokeLinecap="round" style={{ y: shackle }}/>
        <rect x="18" y="40" width="64" height="47" rx="10" fill="url(#lock-metal)" stroke="#b5fff1" strokeWidth="1.5"/>
        <path fill="#045651" d="M47 65a6 6 0 1 1 6 0v6a3 3 0 0 1-6 0Z"/>
      </svg>
    </motion.div>
  );
}

function SealedHost({ lang, progress }: StoryProps) {
  const t = translate(lang);
  const within = useTransform(progress, p => fraction(p, 6.86, 9.48));
  const clipPath = useTransform(within, v => 'inset(0 0 ' + (1 - v) * 100 + '% 0)');
  const top = useTransform(within, v => v * 100 + '%');
  const opacity = useTransform(progress, [6.84,7.16,9.26,9.52], [0,1,1,0]);
  const y = useTransform(progress, [6.84, 11.26], ['-36%', '-1%']);
  const sealed = useTransform(progress, [8.9, 9.34], [0, 1]);
  return (
    <>
      <motion.div className="sealed-host" style={{ clipPath }}>
        <motion.div className="cipher-stream" style={{ y }}>{ciphertext}{'\n'}{ciphertext}</motion.div>
        <div className="sheet-title"><ShieldCheck/>{t('Cifrado local', 'Local encryption')}<motion.span style={{ opacity: sealed }}><Check/></motion.span></div>
        <VaultLock progress={progress}/>
        <div className="cipher-receipt">
          <strong>{hosts[0].name}</strong>
          <div>XChaCha20-Poly1305</div>
        </div>
      </motion.div>
      <motion.div className="seal-scan" style={{ top, opacity }}/>
    </>
  );
}

export function HostEditor(props: StoryProps) {
  const { progress } = props;
  const opacity = useTransform(progress, [2.8, 3.52, 14.06, 15.25], [0, 1, 1, 0]);
  const scale = useTransform(progress, [2.8, 3.68, 6.62, 7.02, 8.84, 14.06, 15.25], [.72, 1, 1, .976, 1, 1, .86], { ease: easeOut });
  const y = useTransform(progress, [2.8, 3.68], ['-14%', '0%'], { ease: easeOut });
  return (
    <motion.div className="host-overlay" style={{ opacity }}>
      <motion.div className="host-sheet" style={{ scale, y }}>
        <HostFields {...props}/>
        <SealedHost {...props}/>
      </motion.div>
    </motion.div>
  );
}
