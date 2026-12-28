import type { Exercise } from 'muscleframes'
import pkg from '../../packages/muscleframes/package.json'

export interface Snippet {
  name: string
  code: string
}

export function snippetsFor({ id, name }: Exercise): Snippet[] {
  const base = `https://cdn.jsdelivr.net/gh/JakhongirIzzatullaev/muscleframes@v${pkg.version}/media/${id}/${id}`
  return [
    {
      name: 'React Native',
      code: `import { Image } from 'expo-image'
import { mediaUrl } from 'muscleframes'

<Image
  source={mediaUrl('${id}', 'webp')}
  placeholder={mediaUrl('${id}', 'poster')}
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
