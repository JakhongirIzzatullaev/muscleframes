# MuscleFrames

Free looping exercise animations with highlighted muscles, ready to drop into a fitness app.

<!-- grid:start -->
<p align="center">
<a href="media/barbell-back-squat/barbell-back-squat.mp4"><img src="docs/grid/barbell-back-squat.webp" width="24%" alt="Barbell Back Squat"></a>
<a href="media/push-up/push-up.mp4"><img src="docs/grid/push-up.webp" width="24%" alt="Push-Up"></a>
<a href="media/dumbbell-lateral-raise/dumbbell-lateral-raise.mp4"><img src="docs/grid/dumbbell-lateral-raise.webp" width="24%" alt="Dumbbell Lateral Raise"></a>
<a href="media/barbell-deadlift/barbell-deadlift.mp4"><img src="docs/grid/barbell-deadlift.webp" width="24%" alt="Barbell Deadlift"></a>
<a href="media/dumbbell-bench-press/dumbbell-bench-press.mp4"><img src="docs/grid/dumbbell-bench-press.webp" width="24%" alt="Dumbbell Bench Press"></a>
<a href="media/barbell-bent-over-row/barbell-bent-over-row.mp4"><img src="docs/grid/barbell-bent-over-row.webp" width="24%" alt="Barbell Bent-Over Row"></a>
<a href="media/dumbbell-reverse-lunge/dumbbell-reverse-lunge.mp4"><img src="docs/grid/dumbbell-reverse-lunge.webp" width="24%" alt="Dumbbell Reverse Lunge"></a>
<a href="media/dumbbell-shoulder-press/dumbbell-shoulder-press.mp4"><img src="docs/grid/dumbbell-shoulder-press.webp" width="24%" alt="Dumbbell Shoulder Press"></a>
</p>
<!-- grid:end -->

<!-- status:start -->
**40 exercises, all animated.**
<!-- status:end -->

[**Browse the animations**](https://jakhongirizzatullaev.github.io/muscleframes/) · [Quick start](#quick-start) · [Code examples](#code-examples) · [All exercises](#exercises) · [Data format](#data-format) · [License](#license)

- Seamless loops, 720x720, 30 fps, dark background (`#0D0F11`)
- Each animation as MP4, animated WebP and a still poster
- JSON with muscles, equipment, instructions, tips and aliases
- Free for commercial apps with a [credit line](#license)

## Quick start

1. Get the files:

   ```sh
   git clone --depth 1 https://github.com/JakhongirIzzatullaev/muscleframes.git
   ```

2. Copy an animation into your app. For a web project with a `public` folder:

   <!-- copy:start -->
   ```sh
   mkdir -p my-app/public/exercises
   cp muscleframes/media/push-up/* my-app/public/exercises/
   ```
   <!-- copy:end -->

   To take every animation, copy `muscleframes/media/*/*` instead.

3. Paste the code for your platform from the examples below.

| File | Use it for |
| --- | --- |
| `<id>.mp4` | Web and native video players. Several times smaller than the WebP. |
| `<id>.webp` | Image components. No video player needed. |
| `<id>-poster.webp` | Still image of the working position, for lists and loading states. |

The [viewer](https://jakhongirizzatullaev.github.io/muscleframes/) has search, filters and downloads for every exercise. To run it on your computer (Node.js 22.12 or newer):

```sh
cd muscleframes
npm install
npm run dev
```

## Code examples

<!-- code:start -->
### HTML

Put the files in `exercises/` next to your page.

```html
<video
  src="exercises/push-up.mp4"
  poster="exercises/push-up-poster.webp"
  width="360" height="360"
  autoplay loop muted playsinline
  aria-label="Push-Up"
></video>
```

### React

Put the files in `public/exercises/`.

```jsx
export function PushUp() {
  return (
    <video
      src="/exercises/push-up.mp4"
      poster="/exercises/push-up-poster.webp"
      width={360}
      height={360}
      autoPlay
      loop
      muted
      playsInline
      aria-label="Push-Up"
    />
  )
}
```

### Vue

Put the files in `public/exercises/`.

```vue
<template>
  <video
    src="/exercises/push-up.mp4"
    poster="/exercises/push-up-poster.webp"
    width="360" height="360"
    autoplay loop muted playsinline
    aria-label="Push-Up"
  />
</template>
```

### React Native

Put the files in `assets/exercises/` and run `npx expo install expo-image`.

```jsx
import { Image } from 'expo-image'

export function PushUp() {
  return (
    <Image
      source={require('./assets/exercises/push-up.webp')}
      placeholder={require('./assets/exercises/push-up-poster.webp')}
      style={{ width: '100%', aspectRatio: 1 }}
      accessibilityLabel="Push-Up"
    />
  )
}
```

### Flutter

Put the files in `assets/exercises/` and add `- assets/exercises/` under `flutter: assets:` in `pubspec.yaml`.

```dart
Image.asset(
  'assets/exercises/push-up.webp',
  semanticLabel: 'Push-Up',
)
```
<!-- code:end -->

For many exercises, build the web path from the exercise ID. React Native needs a fixed path in every `require`, so keep a map from ID to file there.

## Exercises

Main muscles are in bold. Select a preview to open the video.

<!-- exercises:start -->
| Preview | Exercise | Muscles | Equipment |
| --- | --- | --- | --- |
| <a href="media/dumbbell-biceps-curl/dumbbell-biceps-curl.mp4"><img src="media/dumbbell-biceps-curl/dumbbell-biceps-curl-poster.webp" width="96" alt="Dumbbell Biceps Curl"></a> | **Dumbbell Biceps Curl**<br>`dumbbell-biceps-curl` | **Biceps**<br>Forearms | Dumbbells |
| <a href="media/dumbbell-squat/dumbbell-squat.mp4"><img src="media/dumbbell-squat/dumbbell-squat-poster.webp" width="96" alt="Dumbbell Squat"></a> | **Dumbbell Squat**<br>`dumbbell-squat` | **Quads, Glutes**<br>Adductors, Hamstrings, Spinal erectors | Dumbbells |
| <a href="media/dumbbell-lateral-raise/dumbbell-lateral-raise.mp4"><img src="media/dumbbell-lateral-raise/dumbbell-lateral-raise-poster.webp" width="96" alt="Dumbbell Lateral Raise"></a> | **Dumbbell Lateral Raise**<br>`dumbbell-lateral-raise` | **Side delts**<br>Front delts, Traps | Dumbbells |
| <a href="media/dumbbell-hammer-curl/dumbbell-hammer-curl.mp4"><img src="media/dumbbell-hammer-curl/dumbbell-hammer-curl-poster.webp" width="96" alt="Dumbbell Hammer Curl"></a> | **Dumbbell Hammer Curl**<br>`dumbbell-hammer-curl` | **Biceps, Forearms** | Dumbbells |
| <a href="media/dumbbell-romanian-deadlift/dumbbell-romanian-deadlift.mp4"><img src="media/dumbbell-romanian-deadlift/dumbbell-romanian-deadlift-poster.webp" width="96" alt="Dumbbell Romanian Deadlift"></a> | **Dumbbell Romanian Deadlift**<br>`dumbbell-romanian-deadlift` | **Hamstrings, Glutes**<br>Spinal erectors, Forearms | Dumbbells |
| <a href="media/dumbbell-bent-over-row/dumbbell-bent-over-row.mp4"><img src="media/dumbbell-bent-over-row/dumbbell-bent-over-row-poster.webp" width="96" alt="Dumbbell Bent-Over Row"></a> | **Dumbbell Bent-Over Row**<br>`dumbbell-bent-over-row` | **Lats, Rhomboids**<br>Traps, Rear delts, Biceps, Spinal erectors | Dumbbells |
| <a href="media/dumbbell-reverse-lunge/dumbbell-reverse-lunge.mp4"><img src="media/dumbbell-reverse-lunge/dumbbell-reverse-lunge-poster.webp" width="96" alt="Dumbbell Reverse Lunge"></a> | **Dumbbell Reverse Lunge**<br>`dumbbell-reverse-lunge` | **Quads, Glutes**<br>Hamstrings, Adductors, Glute medius | Dumbbells |
| <a href="media/dumbbell-shrug/dumbbell-shrug.mp4"><img src="media/dumbbell-shrug/dumbbell-shrug-poster.webp" width="96" alt="Dumbbell Shrug"></a> | **Dumbbell Shrug**<br>`dumbbell-shrug` | **Traps**<br>Forearms | Dumbbells |
| <a href="media/bodyweight-squat/bodyweight-squat.mp4"><img src="media/bodyweight-squat/bodyweight-squat-poster.webp" width="96" alt="Bodyweight Squat"></a> | **Bodyweight Squat**<br>`bodyweight-squat` | **Quads, Glutes**<br>Adductors, Hamstrings | Bodyweight |
| <a href="media/standing-calf-raise/standing-calf-raise.mp4"><img src="media/standing-calf-raise/standing-calf-raise-poster.webp" width="96" alt="Standing Calf Raise"></a> | **Standing Calf Raise**<br>`standing-calf-raise` | **Calves** | Bodyweight |
| <a href="media/dumbbell-front-raise/dumbbell-front-raise.mp4"><img src="media/dumbbell-front-raise/dumbbell-front-raise-poster.webp" width="96" alt="Dumbbell Front Raise"></a> | **Dumbbell Front Raise**<br>`dumbbell-front-raise` | **Front delts**<br>Side delts, Chest, Serratus | Dumbbells |
| <a href="media/dumbbell-reverse-fly/dumbbell-reverse-fly.mp4"><img src="media/dumbbell-reverse-fly/dumbbell-reverse-fly-poster.webp" width="96" alt="Dumbbell Reverse Fly"></a> | **Dumbbell Reverse Fly**<br>`dumbbell-reverse-fly` | **Rear delts**<br>Rhomboids, Traps, Rotator cuff | Dumbbells |
| <a href="media/push-up/push-up.mp4"><img src="media/push-up/push-up-poster.webp" width="96" alt="Push-Up"></a> | **Push-Up**<br>`push-up` | **Chest, Triceps**<br>Front delts, Serratus, Abs | Bodyweight |
| <a href="media/forward-lunge/forward-lunge.mp4"><img src="media/forward-lunge/forward-lunge-poster.webp" width="96" alt="Forward Lunge"></a> | **Forward Lunge**<br>`forward-lunge` | **Quads, Glutes**<br>Hamstrings, Adductors, Glute medius | Bodyweight |
| <a href="media/glute-bridge/glute-bridge.mp4"><img src="media/glute-bridge/glute-bridge-poster.webp" width="96" alt="Glute Bridge"></a> | **Glute Bridge**<br>`glute-bridge` | **Glutes**<br>Hamstrings, Spinal erectors | Bodyweight |
| <a href="media/plank/plank.mp4"><img src="media/plank/plank-poster.webp" width="96" alt="Forearm Plank"></a> | **Forearm Plank**<br>`plank` | **Abs**<br>Obliques, Serratus, Glutes, Quads | Bodyweight |
| <a href="media/side-plank/side-plank.mp4"><img src="media/side-plank/side-plank-poster.webp" width="96" alt="Side Plank"></a> | **Side Plank**<br>`side-plank` | **Obliques**<br>Glute medius, Abs | Bodyweight |
| <a href="media/crunch/crunch.mp4"><img src="media/crunch/crunch-poster.webp" width="96" alt="Crunch"></a> | **Crunch**<br>`crunch` | **Abs**<br>Obliques | Bodyweight |
| <a href="media/bicycle-crunch/bicycle-crunch.mp4"><img src="media/bicycle-crunch/bicycle-crunch-poster.webp" width="96" alt="Bicycle Crunch"></a> | **Bicycle Crunch**<br>`bicycle-crunch` | **Abs, Obliques** | Bodyweight |
| <a href="media/lying-leg-raise/lying-leg-raise.mp4"><img src="media/lying-leg-raise/lying-leg-raise-poster.webp" width="96" alt="Lying Leg Raise"></a> | **Lying Leg Raise**<br>`lying-leg-raise` | **Abs**<br>Obliques, Quads | Bodyweight |
| <a href="media/mountain-climber/mountain-climber.mp4"><img src="media/mountain-climber/mountain-climber-poster.webp" width="96" alt="Mountain Climber"></a> | **Mountain Climber**<br>`mountain-climber` | **Abs**<br>Obliques, Front delts, Quads | Bodyweight |
| <a href="media/superman/superman.mp4"><img src="media/superman/superman-poster.webp" width="96" alt="Superman"></a> | **Superman**<br>`superman` | **Spinal erectors**<br>Glutes, Hamstrings | Bodyweight |
| <a href="media/bird-dog/bird-dog.mp4"><img src="media/bird-dog/bird-dog-poster.webp" width="96" alt="Bird Dog"></a> | **Bird Dog**<br>`bird-dog` | **Spinal erectors, Glutes**<br>Abs, Front delts | Bodyweight |
| <a href="media/dumbbell-bench-press/dumbbell-bench-press.mp4"><img src="media/dumbbell-bench-press/dumbbell-bench-press-poster.webp" width="96" alt="Dumbbell Bench Press"></a> | **Dumbbell Bench Press**<br>`dumbbell-bench-press` | **Chest**<br>Triceps, Front delts | Dumbbells, Bench |
| <a href="media/dumbbell-fly/dumbbell-fly.mp4"><img src="media/dumbbell-fly/dumbbell-fly-poster.webp" width="96" alt="Dumbbell Fly"></a> | **Dumbbell Fly**<br>`dumbbell-fly` | **Chest**<br>Front delts | Dumbbells, Bench |
| <a href="media/dumbbell-shoulder-press/dumbbell-shoulder-press.mp4"><img src="media/dumbbell-shoulder-press/dumbbell-shoulder-press-poster.webp" width="96" alt="Dumbbell Shoulder Press"></a> | **Dumbbell Shoulder Press**<br>`dumbbell-shoulder-press` | **Front delts, Side delts**<br>Triceps, Traps, Serratus | Dumbbells |
| <a href="media/dumbbell-overhead-triceps-extension/dumbbell-overhead-triceps-extension.mp4"><img src="media/dumbbell-overhead-triceps-extension/dumbbell-overhead-triceps-extension-poster.webp" width="96" alt="Dumbbell Overhead Triceps Extension"></a> | **Dumbbell Overhead Triceps Extension**<br>`dumbbell-overhead-triceps-extension` | **Triceps** | Dumbbells |
| <a href="media/dumbbell-one-arm-row/dumbbell-one-arm-row.mp4"><img src="media/dumbbell-one-arm-row/dumbbell-one-arm-row-poster.webp" width="96" alt="Dumbbell One-Arm Row"></a> | **Dumbbell One-Arm Row**<br>`dumbbell-one-arm-row` | **Lats**<br>Rhomboids, Traps, Rear delts, Biceps | Dumbbells, Bench |
| <a href="media/pull-up/pull-up.mp4"><img src="media/pull-up/pull-up-poster.webp" width="96" alt="Pull-Up"></a> | **Pull-Up**<br>`pull-up` | **Lats**<br>Biceps, Rhomboids, Traps, Forearms | Pull-up bar |
| <a href="media/bench-dip/bench-dip.mp4"><img src="media/bench-dip/bench-dip-poster.webp" width="96" alt="Bench Dip"></a> | **Bench Dip**<br>`bench-dip` | **Triceps**<br>Chest, Front delts | Bench |
| <a href="media/barbell-back-squat/barbell-back-squat.mp4"><img src="media/barbell-back-squat/barbell-back-squat-poster.webp" width="96" alt="Barbell Back Squat"></a> | **Barbell Back Squat**<br>`barbell-back-squat` | **Quads, Glutes**<br>Adductors, Hamstrings, Spinal erectors | Barbell |
| <a href="media/barbell-front-squat/barbell-front-squat.mp4"><img src="media/barbell-front-squat/barbell-front-squat-poster.webp" width="96" alt="Barbell Front Squat"></a> | **Barbell Front Squat**<br>`barbell-front-squat` | **Quads**<br>Glutes, Adductors, Spinal erectors, Abs | Barbell |
| <a href="media/barbell-deadlift/barbell-deadlift.mp4"><img src="media/barbell-deadlift/barbell-deadlift-poster.webp" width="96" alt="Barbell Deadlift"></a> | **Barbell Deadlift**<br>`barbell-deadlift` | **Glutes, Hamstrings, Spinal erectors**<br>Quads, Traps, Lats, Forearms | Barbell |
| <a href="media/barbell-romanian-deadlift/barbell-romanian-deadlift.mp4"><img src="media/barbell-romanian-deadlift/barbell-romanian-deadlift-poster.webp" width="96" alt="Barbell Romanian Deadlift"></a> | **Barbell Romanian Deadlift**<br>`barbell-romanian-deadlift` | **Hamstrings, Glutes**<br>Spinal erectors, Forearms | Barbell |
| <a href="media/barbell-bent-over-row/barbell-bent-over-row.mp4"><img src="media/barbell-bent-over-row/barbell-bent-over-row-poster.webp" width="96" alt="Barbell Bent-Over Row"></a> | **Barbell Bent-Over Row**<br>`barbell-bent-over-row` | **Lats, Rhomboids**<br>Traps, Rear delts, Biceps, Spinal erectors | Barbell |
| <a href="media/barbell-bench-press/barbell-bench-press.mp4"><img src="media/barbell-bench-press/barbell-bench-press-poster.webp" width="96" alt="Barbell Bench Press"></a> | **Barbell Bench Press**<br>`barbell-bench-press` | **Chest**<br>Triceps, Front delts | Barbell, Bench |
| <a href="media/barbell-overhead-press/barbell-overhead-press.mp4"><img src="media/barbell-overhead-press/barbell-overhead-press-poster.webp" width="96" alt="Barbell Overhead Press"></a> | **Barbell Overhead Press**<br>`barbell-overhead-press` | **Front delts, Side delts**<br>Triceps, Traps, Serratus | Barbell |
| <a href="media/barbell-curl/barbell-curl.mp4"><img src="media/barbell-curl/barbell-curl-poster.webp" width="96" alt="Barbell Curl"></a> | **Barbell Curl**<br>`barbell-curl` | **Biceps**<br>Forearms | Barbell |
| <a href="media/barbell-hip-thrust/barbell-hip-thrust.mp4"><img src="media/barbell-hip-thrust/barbell-hip-thrust-poster.webp" width="96" alt="Barbell Hip Thrust"></a> | **Barbell Hip Thrust**<br>`barbell-hip-thrust` | **Glutes**<br>Hamstrings, Quads, Adductors | Barbell, Bench |
| <a href="media/barbell-good-morning/barbell-good-morning.mp4"><img src="media/barbell-good-morning/barbell-good-morning-poster.webp" width="96" alt="Barbell Good Morning"></a> | **Barbell Good Morning**<br>`barbell-good-morning` | **Hamstrings, Spinal erectors**<br>Glutes, Adductors | Barbell |
<!-- exercises:end -->

Missing one? [Request an exercise](https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template=request-exercise.yml).

## Data format

[`data/exercises.json`](data/exercises.json) holds every exercise in the `exercises` array:

<!-- data:start -->
```json
{
  "id": "push-up",
  "name": "Push-Up",
  "equipment": [],
  "primary": ["chest", "triceps"],
  "secondary": ["delts_front", "serratus", "abs"],
  "aliases": ["Press-Up", "Pushup"],
  "instructions": ["…"],
  "tips": ["…"],
  "status": "ready",
  "media": {
    "mp4": "media/push-up/push-up.mp4",
    "webp": "media/push-up/push-up.webp",
    "poster": "media/push-up/push-up-poster.webp"
  },
  "reviewed": false
}
```
<!-- data:end -->

- `equipment` is empty for bodyweight exercises.
- `status` is `ready` or `planned`. Only ready exercises have `media`.
- `reviewed` turns `true` once a person has checked the text against the animation.
- Display names for muscles and equipment are in [`data/labels.json`](data/labels.json).

The remaining fields are described in the [JSON Schema](schema/exercise.schema.json). For TypeScript there is a typed package in [`packages/muscleframes`](packages/muscleframes); it is not on npm yet.

The texts are general information, not medical or training advice. Highlighted muscles are simplified and do not show measured muscle activity.

## Plans

- Finish the remaining animations
- Check every text against its animation
- Publish the npm package

Changes are listed in the [changelog](CHANGELOG.md). To help, read [CONTRIBUTING.md](CONTRIBUTING.md). If you need clips in the colors of your own app, [describe the style](https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template=custom-style.yml).

## License

- Code: [MIT](LICENSE)
- Data and animations (`data/`, `media/`, `docs/`): [CC BY 4.0](LICENSE-DATA)

Commercial use is allowed with credit. Put this line in your About or Licenses screen:

```
Exercise animations and data: MuscleFrames by Jakhongir Izzatullaev (https://github.com/JakhongirIzzatullaev/muscleframes), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
```

If you changed the files, say so next to the credit.
