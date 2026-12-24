interface RecipeSourceProps {
  markdown: string
}

/** The recipe file as written, with numbered lines */
export function RecipeSource({ markdown }: RecipeSourceProps) {
  const lines = markdown.replace(/\r?\n$/, '').split(/\r?\n/)

  return (
    <pre className="card recipe-source">
      <code>
        {lines.map((line, i) => (
          <span key={i} className={/^#{1,6}\s/.test(line) ? 'source-line is-heading' : 'source-line'}>
            {line}
          </span>
        ))}
      </code>
    </pre>
  )
}
