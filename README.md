# MuscleFrames

A free set of 40 exercise animations for people who build fitness apps. Each exercise comes as a looping 720x720 clip with the working muscles highlighted, plus structured data: muscles, equipment, instructions, tips and aliases.

<!-- status:start -->
**0 of 40 animations are ready.**
<!-- status:end -->

[Request an exercise](https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template=request-exercise.yml) or [order a custom style](https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template=custom-style.yml) for your app.

The exercise data is complete and usable now. Animations are added in batches; an exercise gets the status `ready` once all of its files are in this repository.

## What you get

| File | Use |
| --- | --- |
| `media/<id>/<id>.mp4` | Looping video, smallest download |
| `media/<id>/<id>.webp` | Animated image, no video player needed |
| `media/<id>/<id>-poster.webp` | Still frame for lists and loading states |
| `data/exercises.json` | All exercise data in one file |

## Quick start

For production, download the clips and ship them with your app or serve them from your own hosting. Your app then works offline or depends only on servers you control.

### 1. Download the clips

Get the source archive from the [releases page](https://github.com/JakhongirIzzatullaev/muscleframes/releases) and copy the files you need from `media/<id>/`. Exercises marked Ready in the [table below](#exercises) have files.

The examples use `bodyweight-squat`. Keep the [credit line](#license) somewhere in your app.

### 2. Add them to your app

#### React Native

Put the files in `assets/exercises/` and show the animated WebP with [expo-image](https://docs.expo.dev/versions/latest/sdk/image/):

```tsx
import { Image } from 'expo-image'

export function ExerciseAnimation() {
  return (
    <Image
      source={require('./assets/exercises/bodyweight-squat.webp')}
      placeholder={require('./assets/exercises/bodyweight-squat-poster.webp')}
      accessibilityLabel="Bodyweight Squat"
      style={{ width: '100%', aspectRatio: 1 }}
    />
  )
}
```

React Native needs a fixed path in every `require`, so for many exercises keep a map from exercise ID to file.

#### Flutter

Put the files in `assets/exercises/` and list the folder in `pubspec.yaml`:

```yaml
flutter:
  assets:
    - assets/exercises/
```

`Image.asset` plays animated WebP without extra packages:

```dart
Image.asset(
  'assets/exercises/bodyweight-squat.webp',
  semanticLabel: 'Bodyweight Squat',
)
```

#### Web

Put the files in the public folder of your site:

```html
<video
  src="/exercises/bodyweight-squat.mp4"
  poster="/exercises/bodyweight-squat-poster.webp"
  width="720" height="720"
  autoplay loop muted playsinline
  aria-label="Bodyweight Squat"
></video>
```

### Or load them from your own hosting

This keeps the app download small.

1. Upload the `media/` folder of a release. Keep the layout `<id>/<id>.mp4`, `<id>/<id>.webp`, `<id>/<id>-poster.webp`.
2. Serve `.mp4` as `video/mp4` and `.webp` as `image/webp`. For video, make sure the server supports range requests; Safari needs them.
3. Build the URLs yourself or pass the folder address to `mediaUrl` from the [npm package](#exercise-data) as `mediaBase`:

```ts
import { mediaUrl } from 'muscleframes'

const mediaBase = 'https://cdn.example.com/muscleframes'
mediaUrl('bodyweight-squat', 'webp', { mediaBase })
// https://cdn.example.com/muscleframes/bodyweight-squat/bodyweight-squat.webp
```

Use files from the same release as your package version.

### Try it without downloading

For a quick test or a demo you can load a clip from jsDelivr. **Do not use these URLs in production:** jsDelivr is a free public service, not a video host for your app, and we do not control it.

```
https://cdn.jsdelivr.net/gh/JakhongirIzzatullaev/muscleframes@v0.1.0/media/bodyweight-squat/bodyweight-squat.webp
```

`mediaUrl` returns jsDelivr URLs when you do not pass `mediaBase`. They work once the release is tagged and the exercise is Ready.

## Exercise data

`data/exercises.json` holds the muscles, equipment and texts. You can bundle the file with any app; in Flutter, add it to your assets and read it with `jsonDecode`.

For JavaScript and TypeScript there is a small typed package with no dependencies. It contains the data, not the clips. It is not on npm yet; the command below will work after the first release.

```sh
npm install muscleframes
```

```ts
import { filterExercises, getExercise, mediaUrl } from 'muscleframes'

const squat = getExercise('bodyweight-squat')
const chestWithDumbbells = filterExercises({ muscle: 'chest', equipment: 'dumbbells' })
const bodyweight = filterExercises({ equipment: 'none' })
const url = mediaUrl('bodyweight-squat', 'mp4', {
  mediaBase: 'https://cdn.example.com/muscleframes',
}) // null until the animation is ready
```

## Exercises

<!-- exercises:start -->
| Exercise | ID | Equipment | Primary muscles | Animation |
| --- | --- | --- | --- | --- |
| Dumbbell Biceps Curl | `dumbbell-biceps-curl` | Dumbbells | Biceps | Planned |
| Dumbbell Squat | `dumbbell-squat` | Dumbbells | Quads, Glutes | Planned |
| Dumbbell Lateral Raise | `dumbbell-lateral-raise` | Dumbbells | Side delts | Planned |
| Dumbbell Hammer Curl | `dumbbell-hammer-curl` | Dumbbells | Biceps, Forearms | Planned |
| Dumbbell Romanian Deadlift | `dumbbell-romanian-deadlift` | Dumbbells | Hamstrings, Glutes | Planned |
| Dumbbell Bent-Over Row | `dumbbell-bent-over-row` | Dumbbells | Lats, Rhomboids | Planned |
| Dumbbell Reverse Lunge | `dumbbell-reverse-lunge` | Dumbbells | Quads, Glutes | Planned |
| Dumbbell Shrug | `dumbbell-shrug` | Dumbbells | Traps | Planned |
| Bodyweight Squat | `bodyweight-squat` | Bodyweight | Quads, Glutes | Planned |
| Standing Calf Raise | `standing-calf-raise` | Bodyweight | Calves | Planned |
| Dumbbell Front Raise | `dumbbell-front-raise` | Dumbbells | Front delts | Planned |
| Dumbbell Reverse Fly | `dumbbell-reverse-fly` | Dumbbells | Rear delts | Planned |
| Push-Up | `push-up` | Bodyweight | Chest, Triceps | Planned |
| Forward Lunge | `forward-lunge` | Bodyweight | Quads, Glutes | Planned |
| Glute Bridge | `glute-bridge` | Bodyweight | Glutes | Planned |
| Forearm Plank | `plank` | Bodyweight | Abs | Planned |
| Side Plank | `side-plank` | Bodyweight | Obliques | Planned |
| Crunch | `crunch` | Bodyweight | Abs | Planned |
| Bicycle Crunch | `bicycle-crunch` | Bodyweight | Abs, Obliques | Planned |
| Lying Leg Raise | `lying-leg-raise` | Bodyweight | Abs | Planned |
| Mountain Climber | `mountain-climber` | Bodyweight | Abs | Planned |
| Superman | `superman` | Bodyweight | Spinal erectors | Planned |
| Bird Dog | `bird-dog` | Bodyweight | Spinal erectors, Glutes | Planned |
| Dumbbell Bench Press | `dumbbell-bench-press` | Dumbbells, Bench | Chest | Planned |
| Dumbbell Fly | `dumbbell-fly` | Dumbbells, Bench | Chest | Planned |
| Dumbbell Shoulder Press | `dumbbell-shoulder-press` | Dumbbells | Front delts, Side delts | Planned |
| Dumbbell Overhead Triceps Extension | `dumbbell-overhead-triceps-extension` | Dumbbells | Triceps | Planned |
| Dumbbell One-Arm Row | `dumbbell-one-arm-row` | Dumbbells, Bench | Lats | Planned |
| Pull-Up | `pull-up` | Pull-up bar | Lats | Planned |
| Bench Dip | `bench-dip` | Bench | Triceps | Planned |
| Barbell Back Squat | `barbell-back-squat` | Barbell | Quads, Glutes | Planned |
| Barbell Front Squat | `barbell-front-squat` | Barbell | Quads | Planned |
| Barbell Deadlift | `barbell-deadlift` | Barbell | Glutes, Hamstrings, Spinal erectors | Planned |
| Barbell Romanian Deadlift | `barbell-romanian-deadlift` | Barbell | Hamstrings, Glutes | Planned |
| Barbell Bent-Over Row | `barbell-bent-over-row` | Barbell | Lats, Rhomboids | Planned |
| Barbell Bench Press | `barbell-bench-press` | Barbell, Bench | Chest | Planned |
| Barbell Overhead Press | `barbell-overhead-press` | Barbell | Front delts, Side delts | Planned |
| Barbell Curl | `barbell-curl` | Barbell | Biceps | Planned |
| Barbell Hip Thrust | `barbell-hip-thrust` | Barbell, Bench | Glutes | Planned |
| Barbell Good Morning | `barbell-good-morning` | Barbell | Hamstrings, Spinal erectors | Planned |
<!-- exercises:end -->

## How it is made

The figure and the animation are made in Blender. The clips are rendered as frames and exported to MP4 and WebP.

AI was used in two places. The muscle artwork on the figure was created with the help of AI. The exercise instructions, tips and aliases were drafted with AI.

Mistakes are possible. An exercise is marked `reviewed` only after a person has checked its text against the finished animation. That check is not a certification by a coach or a physiotherapist. The highlighted muscles are simplified and do not show measured muscle activity.

## Data format

`data/exercises.json` follows [`schema/exercise.schema.json`](schema/exercise.schema.json). Muscle ids come from the `muscle_ids` list in the same file. An empty `equipment` array means bodyweight. `reviewed` turns `true` once a person has checked the texts against the finished animation.

The texts describe how to perform a movement. They are general information, not medical or personal training advice.

## Development

Requires Node.js 22.12 or newer.

```sh
npm install
npm run validate    # data, media and README checks
npm test            # validator and package tests
npm run dev         # exercise viewer
npm run build:site  # static build in site/dist
npm run readme      # refresh the status line and table in this file
```

The viewer loads clips from jsDelivr by default. To use another address, set it at build time:

```sh
VITE_MEDIA_BASE=https://cdn.example.com/muscleframes npm run build:site
```

### Adding animations

The WebP files are built from numbered PNG frames (720x720 or larger, square, 30 fps) with `img2webp` and `cwebp`. On macOS, `brew install webp` installs both.

```sh
npm run make-webp -- <frames folder> <id> <output folder>
```

Put `<id>.mp4` in the same output folder, then publish:

```sh
npm run add-media -- <output folder>
```

The folder may hold files for several exercises. `add-media` checks names, that all three files exist, the 720x720 size and the duration (1 to 15 seconds, the same for MP4 and WebP). Then it copies the files to `media/<id>/`, sets the status to `ready` and updates this README. If any check fails, nothing changes. Add `--replace` to overwrite published files.

## License

- Code: [MIT](LICENSE)
- Exercise data and media (`data/`, `media/`): [CC BY 4.0](LICENSE-DATA)

You may use the data and animations in commercial apps, as long as you give credit. Copy this line into your About or Licenses screen:

```
Exercise animations and data: MuscleFrames by Jakhongir Izzatullaev (https://github.com/JakhongirIzzatullaev/muscleframes), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

If you changed the files, say so next to the credit.
