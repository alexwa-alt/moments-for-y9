# Turning Forces – Year 9 moments simulation

An interactive replacement for the practical activities in the "Turning forces" lesson.
Students work through 16 activities (about 20–30 minutes) covering:

- what a moment (turning effect) is, and its units (N m and N cm)
- virtual demos: pushing a door, undoing a nut with different spanners
- a seesaw model and a virtual balance beam (replaces Task A)
- balance challenge cards
- finding the pattern: force × distance is equal on both sides when balanced
- calculating moments, clockwise vs anticlockwise
- predicting whether beams balance, completing a results table (replaces Task B)
- finding a missing force or distance, and real-world sport contexts

Progress and points are saved in the student's browser on that device.

## Publishing on GitHub Pages
1. In the repository on GitHub, go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose the branch that holds these files (e.g. `main`) and the `/ (root)` folder, then **Save**.
4. After a minute or two the site appears at `https://<your-username>.github.io/<repository-name>/`.

## Editing
Plain HTML, CSS and JavaScript – no build step.
- `index.html` – home page
- `activity.html` – loads one activity, chosen by `?id=...`
- `js/state.js` – list of activities and saved progress
- `js/beam.js` – the reusable beam / seesaw drawing
- `js/activities/*.js` – one file per activity

Content adapted from Oak National Academy (Open Government Licence v3.0).
