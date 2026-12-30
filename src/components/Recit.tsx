export interface Chapitre { titre: string; textes: string[]; photo?: string; alt?: string; cadrage?: string; legende?: string }

/** Une histoire en chapitres. Les photos passent d'un côté à l'autre. */
export function Recit({ chapitres }: { chapitres: Chapitre[] }) {
  return (
    <div className="recit">
      {chapitres.map(c => (
        <section key={c.titre} className={`chapitre${c.photo ? ' illustre' : ''}`}>
          <div>
            <h2>{c.titre}</h2>
            {c.textes.map(t => <p key={t}>{t}</p>)}
          </div>
          {c.photo && (
            <figure>
              <img src={c.photo} alt={c.alt ?? ''} loading="lazy" style={{ objectPosition: c.cadrage }} />
              {c.legende && <figcaption>{c.legende}</figcaption>}
            </figure>
          )}
        </section>
      ))}
    </div>
  )
}

/** Grands nombres, sous une ligne dorée. */
export function Chiffres({ liste }: { liste: { nombre: string; texte: string }[] }) {
  return <dl className="chiffres">{liste.map(c => <div key={c.texte}><dt>{c.texte}</dt><dd>{c.nombre}</dd></div>)}</dl>
}
