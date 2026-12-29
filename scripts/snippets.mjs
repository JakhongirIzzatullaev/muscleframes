// Code examples for one exercise. README.md and the viewer both use them, so they cannot drift apart.

/**
 * @typedef {{ name: string, lang: string, setup: string, code: string }} Snippet
 * @param {{ id: string, name: string }} exercise
 * @returns {Snippet[]}
 */
export function snippetsFor({ id, name }) {
  const component = name.replace(/[^A-Za-z0-9]+/g, '')
  return [
    {
      name: 'HTML',
      lang: 'html',
      setup: 'Put the files in `exercises/` next to your page.',
      code: `<video
  src="exercises/${id}.mp4"
  poster="exercises/${id}-poster.webp"
  width="360" height="360"
  autoplay loop muted playsinline
  aria-label="${name}"
></video>`,
    },
    {
      name: 'React',
      lang: 'jsx',
      setup: 'Put the files in `public/exercises/`.',
      code: `export function ${component}() {
  return (
    <video
      src="/exercises/${id}.mp4"
      poster="/exercises/${id}-poster.webp"
      width={360}
      height={360}
      autoPlay
      loop
      muted
      playsInline
      aria-label="${name}"
    />
  )
}`,
    },
    {
      name: 'Vue',
      lang: 'vue',
      setup: 'Put the files in `public/exercises/`.',
      code: `<template>
  <video
    src="/exercises/${id}.mp4"
    poster="/exercises/${id}-poster.webp"
    width="360" height="360"
    autoplay loop muted playsinline
    aria-label="${name}"
  />
</template>`,
    },
    {
      name: 'React Native',
      lang: 'jsx',
      setup: 'Put the files in `assets/exercises/` and run `npx expo install expo-image`.',
      code: `import { Image } from 'expo-image'

export function ${component}() {
  return (
    <Image
      source={require('./assets/exercises/${id}.webp')}
      placeholder={require('./assets/exercises/${id}-poster.webp')}
      style={{ width: '100%', aspectRatio: 1 }}
      accessibilityLabel="${name}"
    />
  )
}`,
    },
    {
      name: 'Flutter',
      lang: 'dart',
      setup: 'Put the files in `assets/exercises/` and add `- assets/exercises/` under `flutter: assets:` in `pubspec.yaml`.',
      code: `Image.asset(
  'assets/exercises/${id}.webp',
  semanticLabel: '${name}',
)`,
    },
  ]
}
