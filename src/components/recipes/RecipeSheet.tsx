import type { RecipeLayout } from '../../lib/recipeLayout'
import { formatDate } from '../../lib/formatDate'
import { Tag } from '../ui/Tag'
import { RecipePhoto } from './RecipePhoto'
import ClockIcon from '../../assets/icons/clock.svg?react'

interface RecipeSheetProps {
  layout: RecipeLayout
  slug: string
  /** Where the Markdown file behind the page lives */
  fileUrl: string
}

/** The shelf card opened out: same surface and picture, with the whole introduction */
export function RecipeSheet({ layout, slug, fileUrl }: RecipeSheetProps) {
  const { added, source } = layout.record

  return (
    <div className="sheet card">
      <RecipePhoto className="card-media sheet-media" src={layout.image?.src} alt={layout.image?.alt} slug={slug} />
      <div className="sheet-text">
        <div className="sheet-top">
          {added && <span>Discovered on {formatDate(added)}</span>}
          <a href={fileUrl} target="_blank" rel="noopener noreferrer">{slug}.md ↗</a>
        </div>
        <h1>{layout.title}</h1>
        {source && (
          <p className="sheet-after">
            after <a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>
          </p>
        )}
        {layout.intro && <div className="prose sheet-intro" dangerouslySetInnerHTML={{ __html: layout.intro }} />}
        <div className="flex flex-wrap gap-2">
          {layout.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
          {layout.origin && <Tag className="tag-neutral">{layout.origin}</Tag>}
          {layout.prepTime && (
            <Tag className="tag-neutral">
              <ClockIcon width={14} height={14} aria-hidden />
              {layout.prepTime}
            </Tag>
          )}
        </div>
      </div>
    </div>
  )
}
