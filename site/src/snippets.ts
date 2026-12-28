import type { Exercise } from 'muscleframes'
import { isCustomBase, mediaBase } from './config'

export interface Snippet {
  name: string
  code: string
}

export function snippetsFor({ id, name }: Exercise): Snippet[] {
  const base = `${mediaBase}/${id}/${id}`
  const options = isCustomBase ? `, { mediaBase: '${mediaBase}' }` : ''
  return [
    {
      name: 'React Native',
      code: `import { Image } from 'expo-image'
import { mediaUrl } from 'muscleframes'

<Image
  source={mediaUrl('${id}', 'webp'${options})}
  placeholder={mediaUrl('${id}', 'poster'${options})}
  accessibilityLabel="${name}"
  style={{ width: '100%', aspectRatio: 1 }}
/>`,
    },
    {
      name: 'Flutter',
      code: `Image.network(
  '${base}.webp',
  semanticLabel: '${name}',
)`,
    },
    {
      name: 'Web',
      code: `<video
  src="${base}.mp4"
  poster="${base}-poster.webp"
  width="720" height="720"
  autoplay loop muted playsinline
  aria-label="${name}"
></video>`,
    },
  ]
}
