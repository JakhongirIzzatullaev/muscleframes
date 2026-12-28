import { DEFAULT_MEDIA_BASE } from 'muscleframes'

const custom = (import.meta.env.VITE_MEDIA_BASE as string | undefined)?.trim().replace(/\/+$/, '')

export const mediaBase = custom || DEFAULT_MEDIA_BASE
export const isCustomBase = mediaBase !== DEFAULT_MEDIA_BASE

const repo = 'https://github.com/JakhongirIzzatullaev/muscleframes'
const newIssue = `${repo}/issues/new?template=`
export const quickStartUrl = `${repo}#quick-start`
export const requestUrl = `${newIssue}request-exercise.yml`
export const customStyleUrl = `${newIssue}custom-style.yml`
export const repoUrl = repo

/** Set to true after the first npm release. Shows the install command on the home page. */
export const npmPublished = false

/** Opens the request form with the exercise already filled in. */
export function requestSoonerUrl(name: string, equipment: string) {
  const fields = new URLSearchParams({ title: `Exercise request: ${name}`, exercise: name, equipment })
  return `${requestUrl}&${fields}`
}
