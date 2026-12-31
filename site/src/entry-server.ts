import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { createViewer, pageOf } from './app'

/** HTML and head data of one page. Used by ../build.mjs. */
export async function render(path: string) {
  const { app, router } = createViewer(createMemoryHistory(import.meta.env.BASE_URL))
  await router.push(path)
  return { html: await renderToString(app), page: pageOf(router.currentRoute.value) }
}
