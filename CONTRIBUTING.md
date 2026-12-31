# Contributing

Corrections to the texts, bug reports and fixes to the code are welcome. The animations themselves come from one Blender project, so new clips are added by the maintainer. To suggest one, [open a request](https://github.com/JakhongirIzzatullaev/muscleframes/issues/new?template=request-exercise.yml).

## Setup

You need Node.js 22.12 or newer.

```sh
npm install
npm run dev         # viewer with live reload
npm run validate    # data, media and README checks
npm test            # script and package tests
npm run build:site  # static viewer in site/dist, one page per exercise
```

CI runs the last three on every pull request.

## Changing the data

- Edit `data/exercises.json`, then run `npm run readme` to update the README.
- Keep `id` values as they are; apps depend on them.
- Write your own text. Do not copy it from other datasets, books or apps.
- Describe the movement. Do not promise results or give medical advice.
- Leave `reviewed` as it is. The maintainer sets it after checking the text against the animation.

The code examples in the README come from `scripts/snippets.mjs`, which the viewer uses too. Edit them there.

## Adding a clip (maintainer)

You need `ffmpeg` and the WebP tools (`brew install ffmpeg webp`). Name the finished clip after the exercise ID. It must be a square MP4 of at least 720x720 that loops.

```sh
npm run add-clip -- path/to/push-up.mp4
```

The command converts the clip, checks the result, copies it to `media/<id>/`, marks the exercise as ready and updates the README. If a check fails, the repository stays as it was.

Pass a folder to publish every new clip in it. Add `--replace` to overwrite published ones.

The poster shows the working position, such as the bottom of a squat. The command finds that frame by itself. To choose another one, give its number (30 frames per second); for a published clip this changes only the poster:

```sh
npm run add-clip -- path/to/push-up.mp4 --poster 48
```

To take an animation back, run `npm run remove-clip -- push-up`. It deletes the files and marks the exercise as planned.

Do not commit scenes, raw renders or material made by others.

## License

Code contributions are released under [MIT](LICENSE), data contributions under [CC BY 4.0](LICENSE-DATA).
