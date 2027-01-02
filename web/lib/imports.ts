import { type Lang, translate } from './site';

// Fictitious records shared by the migration demo and the multi-host preview.
// Nothing in the site reads an installed client's profiles or secrets.
export function importExamples(lang: Lang) {
  const t = translate(lang);
  return [
    {
      name: 'web-1',
      user: 'ci',
      domain: 'web-1',
      item: t('1 túnel', '1 tunnel'),
      review: t('1 túnel', '1 tunnel'),
      result: t('Túnel importado', 'Tunnel imported'),
      title: t('El túnel viaja contigo', 'Your tunnel comes along'),
      note: t(
        'Revisa el puerto y el destino del túnel antes de abrirlo.',
        'Check the port and destination before opening the tunnel.'
      ),
    },
    {
      name: 'bastion',
      user: 'ops',
      domain: 'bastion',
      item: t('1 aviso', '1 warning'),
      review: t('Revisar saltos', 'Review jumps'),
      result: t('Saltos configurados', 'Jumps configured'),
      title: t('Revisa los saltos', 'Check the jump chain'),
      note: t('Vuelve a configurar la cadena de saltos de bastion.', 'Recreate the jump chain for bastion.'),
    },
    {
      name: 'lab-mosh',
      user: 'lab',
      domain: 'lab',
      item: t('1 aviso', '1 warning'),
      review: t('Revisar Mosh', 'Review Mosh'),
      result: t('SSH seleccionado', 'SSH selected'),
      title: t('Este host usa Mosh', 'This host uses Mosh'),
      note: t(
        'lab-mosh se conecta por SSH. Activa Mosh de nuevo en Vaelik.',
        'lab-mosh connects over SSH. Re-enable Mosh in Vaelik.'
      ),
    },
  ];
}
export type ExampleHost = ReturnType<typeof importExamples>[number];
