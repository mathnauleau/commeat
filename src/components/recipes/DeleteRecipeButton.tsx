import { Button } from '../ui/Button'
import TrashIcon from '../../assets/icons/trash.svg?react'

/** Opens the confirm dialog; an icon on phones, labelled from 40rem (see .delete-recipe) */
export function DeleteRecipeButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="destructive" className="delete-recipe" aria-label="Delete recipe" onClick={onClick}>
      <TrashIcon width={18} height={18} aria-hidden />
      <span>Delete recipe</span>
    </Button>
  )
}
