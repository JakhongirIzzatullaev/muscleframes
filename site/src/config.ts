import { DEFAULT_MEDIA_BASE } from 'muscleframes'

const custom = (import.meta.env.VITE_MEDIA_BASE as string | undefined)?.trim().replace(/\/+$/, '')

export const mediaBase = custom || DEFAULT_MEDIA_BASE
export const isCustomBase = mediaBase !== DEFAULT_MEDIA_BASE

const newIssue = 'https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template='
export const requestUrl = `${newIssue}request-exercise.yml`
export const customStyleUrl = `${newIssue}custom-style.yml`
