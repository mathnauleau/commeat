import type { RecipeSection } from '../../lib/recipeLayout'
import { DeleteRecipeButton } from './DeleteRecipeButton'
import monsteraImg from '../../assets/img/monstera.png'

interface RecipeHistoryProps {
  sections: RecipeSection[]
  onDelete?: () => void
}

/** Full-width green band closing the recipe: every version, and the way to remove it */
export function RecipeHistory({ sections, onDelete }: RecipeHistoryProps) {
  return (
    <section className="history-band">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">
        {sections.map((section, i) => (
          <div key={i} className="prose recipe-section recipe-history">
            <div className="history-head">
              <h2>{section.heading}</h2>
              {i === 0 && onDelete && <DeleteRecipeButton onClick={onDelete} />}
            </div>
            <div dangerouslySetInnerHTML={{ __html: section.body }} />
          </div>
        ))}
      </div>
      <img className="history-plant" src={monsteraImg} alt="" width="1558" height="1008" loading="lazy" />
    </section>
  )
}
