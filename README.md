# Aryan Anand

My portfolio, served by GitHub Pages. There is no build step. To preview it, run this and open http://127.0.0.1:4173

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

## Files

- `index.html` has all the writing, in reading order.
- `projects.js` has the projects. Add one by copying the example at the top of the file, newest first. The Projects section, its menu link and its place on the map stay hidden until there is at least one. YouTube links, video files, pictures and GitHub links all work.
- `sea.js` draws the Projects sea on one canvas behind the words: the bubbles, the animals, the anchor that turns the lights off, and the lighthouse on the way into Research. It loads after `site.js`. To give a project its own animation, add it to `scene`; otherwise its picture is used.
- `media/` has the videos and pictures for projects.
- `style.css` has the layout and colors. Screens up to 960px wide use the phone layout.
- `site.js` moves the camera, and runs the map, skills, projects and contact form. The camera position for each section is in `measure()`, and the map's stops, labels and route are in `PLACES`. The skill notes are in `SKILLS`.
- `art/` has the engravings. The site uses whale, ship, shell, oak, cloud, letter, moon, iris, `sea-ink`, `rail-web`, `stars.svg` and `share.jpg` (the picture shown when the link is shared).
- `fonts/` has Cormorant Garamond with its license.

## Notes

- One picture sits behind the whole page and scrolling moves a camera around it.
- With reduced motion turned on, the animation and smooth travel stop. The writing also reads without JavaScript.
- The University of South Carolina logo loads from sc.edu and must not be altered. Its rules are in the [university's brand toolbox](https://sc.edu/about/offices_and_divisions/communications/toolbox/logos/centered-logo/).
