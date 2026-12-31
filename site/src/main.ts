import { createWebHistory } from 'vue-router'
import { headTags, pathFromHash } from '../../scripts/pages.mjs'
import { createViewer, pageOf } from './app'
import { watchMediaQueries } from './media-query'
import './style.css'

const base = import.meta.env.BASE_URL
const moved = pathFromHash(location.hash)

if (moved && moved !== '/') {
  // Links from the time of hash addresses.
  location.replace(base + moved.slice(1))
} else {
  if (moved) history.replaceState(null, '', base)
  const root = document.getElementById('app')!
  const { app, router } = createViewer(createWebHistory(base), root.childElementCount > 0)
  let first = true
  router.afterEach((to) => {
    // The first page came with its own head tags, except on the development server.
    if (!first || !document.querySelector('head [data-page]')) {
      document.head.querySelectorAll('[data-page]').forEach((tag) => tag.remove())
      if (to.name === 'missing') document.title = 'Page not found | MuscleFrames'
      else document.head.insertAdjacentHTML('beforeend', headTags(pageOf(to)))
    }
    first = false
  })
  router.isReady().then(() => {
    app.mount(root)
    watchMediaQueries()
  })
}
