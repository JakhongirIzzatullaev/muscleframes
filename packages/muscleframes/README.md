# muscleframes

Typed data for the 40 exercises of the MuscleFrames free set, plus media URLs served by jsDelivr. No dependencies, and no video files in the package.

```ts
import { filterExercises, getExercise, mediaUrl } from 'muscleframes'

getExercise('push-up').instructions
filterExercises({ muscle: 'chest', equipment: 'dumbbells' })
filterExercises({ equipment: 'none' }) // bodyweight
mediaUrl('push-up', 'mp4') // string, or null while the animation is planned
```

Files load from jsDelivr. To use your own hosting, pass its address: `mediaUrl('push-up', 'mp4', { mediaBase: 'https://cdn.example.com/muscleframes' })`.

Formats: `mp4`, `webp` (animated), `poster` (still WebP).

Code is MIT. Exercise data and media are CC BY 4.0; the `ATTRIBUTION` export holds a ready-made credit line.
