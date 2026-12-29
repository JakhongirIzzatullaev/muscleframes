const custom = (import.meta.env.VITE_MEDIA_BASE as string | undefined)?.trim().replace(/\/+$/, '')

/** The viewer carries its own copy of media/ (see vite.config.ts), so it works offline and on any host. */
export const mediaBase = custom || `${import.meta.env.BASE_URL}media`

const repo = 'https://github.com/JakhongirIzzatullaev/muscleframes'
const newIssue = `${repo}/issues/new?template=`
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
