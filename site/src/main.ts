import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import ExerciseView from './ExerciseView.vue'
import GridView from './GridView.vue'
import './style.css'

const router = createRouter({
  // Hash URLs work on any static host without rewrite rules.
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: GridView },
    { path: '/exercise/:id', component: ExerciseView, props: true },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})

createApp(App).use(router).mount('#app')
