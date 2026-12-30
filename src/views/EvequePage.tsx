import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Mitre } from '../components/icones'
import { ARCHEVEQUE, EVEQUES, lienEveque } from '../config/eveques'
import { Ligne, Page } from '../components/Page'
import { Recit } from '../components/Recit'
import { Visages } from '../components/Visages'

/** La vie d'un évêque : portrait, dates, récit, puis celui d'avant et celui d'après. */
export function EvequePage({ slug }: { slug: string }) {
  const i = EVEQUES.findIndex(e => e.slug === slug)
  const e = EVEQUES[i]
  const avant = EVEQUES[i - 1]
  const apres = EVEQUES[i + 1]

  return (
    <Page titre={e.nom} intro={<>{e.role}<br />{e === ARCHEVEQUE ? e.dates : `De ${e.dates}`}</>} retour={{ to: '/archidiocese', label: "L'archidiocèse" }}>
      <section className={`vie-eveque${e.petite ? ' petite' : ''}`}>
        {e.photo
          ? <img src={e.photo} alt={`Portrait : ${e.nom}`} className="arche" />
          : <span className="visage-vide arche"><Mitre size={120} strokeWidth={1.2} aria-hidden="true" /></span>}
        <div>
          <p className="chapeau">{e.resume}</p>
          {e.devise && <blockquote>« {e.devise.texte} »{e.devise.traduction && <small>{e.devise.traduction}</small>}</blockquote>}
          <dl className="reperes">{e.reperes.map(r => <div key={r.date}><dt>{r.date}</dt><dd>{r.texte}</dd></div>)}</dl>
        </div>
      </section>

      <Recit chapitres={e.recit} />

      {e === ARCHEVEQUE && (
        <section>
          <h2>L&apos;écouter</h2>
          <Ligne to="/homelies" titre="Homélies">Relire ou réécouter la parole de l&apos;Église</Ligne>
          <Ligne to="/tv" titre="Vidéos et directs">Suivre une célébration</Ligne>
        </section>
      )}

      {slug === 'emile-biayenda' && (
        <section>
          <h2>Prier près de lui</h2>
          <Ligne to="/cathedrale" titre="Se recueillir sur sa tombe">Elle est dans la cathédrale du Sacré-Cœur</Ligne>
          <Ligne to="/prier/mur" titre="Confier une intention">La communauté priera avec vous</Ligne>
        </section>
      )}

      <nav className="eveque-suite" aria-label="Avant et après">
        {avant && <Link href={lienEveque(avant)}><ArrowLeft size={24} aria-hidden="true" /><span>Avant lui<strong>{avant.nom}</strong></span></Link>}
        {apres && <Link href={lienEveque(apres)} className="apres"><span>Après lui<strong>{apres.nom}</strong></span><ArrowRight size={24} aria-hidden="true" /></Link>}
      </nav>

      <section>
        <h2>Tous les évêques de Brazzaville</h2>
        <Visages sauf={slug} />
      </section>

      <p className="sources">Sources : {e.sources.map((s, n) => <span key={s.lien}>{n > 0 && ', '}<a href={s.lien} target="_blank" rel="noopener noreferrer">{s.nom}</a></span>)}.</p>
    </Page>
  )
}
