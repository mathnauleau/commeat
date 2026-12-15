import { useMemo } from 'react'
import { layoutRecipe } from '../../lib/recipeLayout'
import { DeleteRecipeButton } from './DeleteRecipeButton'
import { RecipeHistory } from './RecipeHistory'
import { RecipeIngredients } from './RecipeIngredients'
import { RecipeSheet } from './RecipeSheet'

interface RecipeViewProps {
  markdown: string
  slug: string
  fileUrl: string
  /** Given only to someone who may delete */
  onDelete?: () => void
}

export function RecipeView({ markdown, slug, fileUrl, onDelete }: RecipeViewProps) {
  const layout = useMemo(() => layoutRecipe(markdown), [markdown])
  const history = layout.sections.filter((s) => s.isHistory)
  const notes = layout.sections
    .filter((s) => !s.isHistory)
    .map((section, i) => (
      <section key={i} className="prose recipe-section" dangerouslySetInnerHTML={{ __html: section.html }} />
    ))
  const hasColumns = layout.ingredients.length > 0 || layout.steps !== ''

  return (
    <>
      <main className="max-w-6xl mx-auto px-5 sm:px-10 pb-14">
        <article>
          <RecipeSheet layout={layout} slug={slug} fileUrl={fileUrl} />

          {hasColumns ? (
            <div className="recipe-columns">
              {layout.ingredients.length > 0 && <RecipeIngredients key={slug} sections={layout.ingredients} />}
              {/* Notes read on from the steps, in the same column */}
              {(layout.steps || notes.length > 0) && (
                <div className="recipe-steps">
                  {layout.steps && <div className="prose" dangerouslySetInnerHTML={{ __html: layout.steps }} />}
                  {notes}
                </div>
              )}
            </div>
          ) : (
            notes
          )}
        </article>

        {history.length === 0 && onDelete && (
          <div className="delete-row">
            <DeleteRecipeButton onClick={onDelete} />
          </div>
        )}
      </main>

      {history.length > 0 && <RecipeHistory sections={history} onDelete={onDelete} />}
    </>
  )
}
