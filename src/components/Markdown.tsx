/**
 * Rendu markdown simplifié (titres, citations, listes, gras, italique).
 * Le texte est échappé avant la mise en forme : un contenu saisi dans
 * l'admin ne peut pas injecter de HTML.
 */

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function inline(s: string): string {
  return escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="texte">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('## ')) return <h2 key={i}>{line.slice(3)}</h2>
        if (line.startsWith('### ')) return <h3 key={i}>{line.slice(4)}</h3>
        if (line.startsWith('> ')) return <blockquote key={i} className="lecture" dangerouslySetInnerHTML={{ __html: inline(line.slice(2)) }} />
        if (line.startsWith('- ')) return <p key={i} className="puce" dangerouslySetInnerHTML={{ __html: inline(line.slice(2)) }} />
        const num = /^(\d+)\. (.*)$/.exec(line)
        if (num) return <p key={i} className="puce numero" data-n={`${num[1]}.`} dangerouslySetInnerHTML={{ __html: inline(num[2]) }} />
        if (line.trim() === '') return null
        return <p key={i} dangerouslySetInnerHTML={{ __html: inline(line) }} />
      })}
    </div>
  )
}
