# ImOrion.lol
my portfolio website

The site is laid out like docs: a sidebar, a projects page with search, categories and pages, and one page per project. The sky behind it is raw WebGL (`src/lib/sky`): the stars of Orion sit at their real places, and the camera flies to another spot when the page changes.

A new project only needs an entry in the panel. The first three featured ones become the belt stars on the home page. Projects with something interactive at the top are listed in `src/app/(pages)/projects/[slug]/page.tsx`.

## Adding content

Go to https://imorion.lol/admin/ and sign in with a GitHub token. Saving in the panel commits to `main`, and the site updates by itself a few minutes later.

The panel edits the JSON files in `src/content/`. Uploads go to `public/media/`, `public/videos/` and `public/music/`. Its settings are in `public/admin/config.yml`, so a new field has to be added there and in the matching `src/content/*.ts` file.

Panel uploads are capped at 10 MB, because GitHub drops a panel save that takes more than about 10 seconds to upload. Bigger videos go on YouTube or TikTok, or into `public/videos/` with a normal `git push`, which allows up to 100 MB per file.

The panel script is pinned in `public/admin/index.html`. To update it, change the version and replace the `integrity` value with the new file's sha384 hash.
