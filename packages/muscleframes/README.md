# muscleframes

Typed data for the 40 exercises of the MuscleFrames free set, plus URLs for its media files. No dependencies, and no video files in the package.

```ts
import { filterExercises, getExercise, mediaUrl } from 'muscleframes'

getExercise('push-up').instructions
filterExercises({ muscle: 'chest', equipment: 'dumbbells' })
filterExercises({ equipment: 'none' }) // bodyweight
mediaUrl('push-up', 'mp4') // string, or null while the animation is planned
```

For production, [download the clips](https://github.com/JakhongirIzzatullaev/muscleframes/releases) and put them in your app or on your own hosting, then pass the address:

```ts
mediaUrl('push-up', 'mp4', { mediaBase: 'https://cdn.example.com/muscleframes' })
```

Without `mediaBase` the URLs point to jsDelivr. Use that only for tests and demos.

Formats: `mp4`, `webp` (animated), `poster` (still WebP).

The muscle artwork in the clips was created with the help of AI, and the exercise texts were drafted with AI. The `reviewed` field shows which texts a person has checked.

Code is MIT. Exercise data and media are CC BY 4.0; the `ATTRIBUTION` export holds a ready-made credit line.
