import { DateBloc } from './Page'

export function FicheAnnonce({ titre, texte, date, image }: { titre: string; texte?: string; date: string; image?: string }) {
  return (
    <article className="ligne annonce">
      <DateBloc iso={date} />
      <span><strong>{titre}</strong>{texte && <span>{texte}</span>}</span>
      {image && <img src={image} alt="" loading="lazy" />}
    </article>
  )
}
