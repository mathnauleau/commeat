export type ThemeName = 'botanical' | 'dusk'

export interface ShelfConfig {
  repoName: string
  theme: ThemeName
  cardLayout: 'portrait'
  printFormat: 'A5'
}

/** Which side of a recipe is showing: the laid-out page or the file behind it */
export type RecipeViewMode = 'preview' | 'markdown'
