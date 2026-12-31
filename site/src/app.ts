import { getExercise } from 'muscleframes'
import { createApp as createClientApp, createSSRApp } from 'vue'
import { createRouter, type RouteLocationNormalized, type RouterHistory } from 'vue-router'
import { exercisePage, exercisePath, homePage } from '../../scripts/pages.mjs'
import App from './App.vue'
import ExerciseView from './ExerciseView.vue'
import GridView from './GridView.vue'
import { muscleLabel } from './labels'
import NotFound from './NotFound.vue'

/** The same app for the build, which writes the pages, and for the browser, which takes them over. */
export function createViewer(history: RouterHistory, prerendered = true) {
  const router = createRouter({
    history,
    routes: [
      { path: '/', component: GridView },
      {
        path: exercisePath(':id'), component: ExerciseView, props: true,
        beforeEnter: (to) => Boolean(getExercise(String(to.params.id))) || { name: 'missing', params: { rest: to.path.split('/').slice(1) } },
      },
      { path: '/:rest(.*)*', name: 'missing', component: NotFound },
    ],
    scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  })
  const app = (prerendered ? createSSRApp : createClientApp)(App).use(router)
  return { app, router }
}

export function pageOf(route: RouteLocationNormalized) {
  const exercise = getExercise(String(route.params.id))
  return exercise ? exercisePage(exercise, muscleLabel) : homePage()
}
