import shelfConfig from '../shelf.json' with { type: 'json' }

/** Public home of the cookbook's recipes, where readers go to suggest things */
export const REPO_URL = `https://github.com/${shelfConfig.repoOwner}/${shelfConfig.repoName}`
export const REPO_RAW_URL = `https://raw.githubusercontent.com/${shelfConfig.repoOwner}/${shelfConfig.repoName}/main`
