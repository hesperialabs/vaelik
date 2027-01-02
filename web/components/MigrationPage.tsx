import { ArrowRightLeft, ChevronDown } from 'lucide-react';
import { type Localized, translate } from '@/lib/site';
import { plans, dollars, price } from '@/lib/pricing';
import { ImportDemo } from './ImportDemo';
import { MigrationStory } from './detail/MigrationStory';
import { Closing } from './Closing';
import { MigrationSavings } from './MigrationSavings';

function AnnualRates({ lang }: Localized) {
  const t = translate(lang);
  return (
    <details className="annual-rates">
      <summary>
        {t('Comparar todos los planes con pago anual', 'Compare all plans paid annually')}
        <ChevronDown size={17} />
      </summary>
      <p>{t('Por usuario y año, en USD.', 'Per user per year, in USD.')}</p>
      <table>
        <caption className="sr-only">{t('Coste por usuario y año', 'Annual cost per user')}</caption>
        <thead>
          <tr>
            <th>Vaelik</th>
            <th>Termius</th>
            <th>{t('Ahorro anual', 'Annual savings')}</th>
          </tr>
        </thead>
        <tbody>
          {plans.map(({ name, month, benchmark, rate }) => (
            <tr key={name}>
              <th scope="row">
                <span>{name}</span>
                {dollars(price(month, 'year'), lang)}
              </th>
              <td>
                <span>{benchmark}</span>
                {dollars(rate * 12, lang)}
              </td>
              <td>{dollars(rate * 12 - price(month, 'year'), lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function MigrationPage({ lang }: Localized) {
  const t = translate(lang);
  const steps = [
    {
      title: t('Elige el origen', 'Choose a source'),
      copy: t(
        'En Vaelik para escritorio, abre Importar y elige Termius. Autoriza la lectura del llavero si el sistema te lo pide.',
        'In Vaelik for desktop, open Import and choose Termius. Allow keychain access if your system prompts you.'
      ),
    },
    {
      title: t('Revisa los avisos', 'Review the warnings'),
      copy: t(
        'Comprueba los hosts, identidades, snippets y túneles. Vuelve a configurar los saltos y añade las claves privadas locales por separado.',
        'Review hosts, identities, snippets and tunnels. Recreate jump chains and add local private keys separately.'
      ),
    },
    {
      title: t('Prueba una conexión', 'Test a connection'),
      copy: t(
        'Importa un servidor de pruebas. Las contraseñas y frases de paso se quedan fuera. Comprueba la huella del servidor antes de conectar.',
        'Import a test server. Passwords and passphrases are excluded. Verify the server fingerprint before connecting.'
      ),
    },
  ];

  return (
    <>
      <MigrationStory lang={lang} />
      <section className="wrap compare" id="compare" aria-labelledby="savings-title">
        <MigrationSavings lang={lang} />
        <AnnualRates lang={lang} />
        <p className="price-notice">
          {t(
            'Termius Enterprise se cotiza a medida. Vaelik es independiente de Termius.',
            'Termius Enterprise is priced by quote. Vaelik is independent of Termius.'
          )}
        </p>
      </section>
      <section className="wrap import-guide split-detail" id="import" aria-labelledby="import-title">
        <div>
          <div className="tagline">
            <ArrowRightLeft size={17} />
            {t('Guía de migración', 'Migration guide')}
          </div>
          <h2 className="title" id="import-title">
            {t('Trae tus conexiones.', 'Bring your connections over.')}
          </h2>
          <ol className="import-walkthrough">
            {steps.map(({ title, copy }, i) => (
              <li key={title}>
                <span aria-hidden="true">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <ImportDemo lang={lang} />
      </section>
      <Closing lang={lang} />
    </>
  );
}
