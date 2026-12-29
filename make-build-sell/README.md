# Make, Build, Sell • Garage Years

A portrait-first arcade studio simulator. This is the first playable build, version 0.1. The title is provisional.

## First session

Start in January 1977 with $2,400. Pick a goal and tap **Start a project**. Choose **Hands-on** and use the default Ricochet concept to try both workshops. Decide which rule to teach first, then fit a set of features inside CPU and memory limits. The budget screen lets you buy more capacity. Finish the cabinet, review the test results and decide which fault is worth fixing.

Manufacture for a greater share of each sale, or license for an immediate payment and royalties. The projected cash balance includes overhead. Extra orders expire at the start of the next project. Check the full project result before spending your proceeds.

For a different second release, set programming to zero in **Team & roles**, keep design at 100%, and start a sequel from **Games**. Try reusing a technique. Spend earnings in **Build** or take a repair job in **Market**. The garage stays open after you hit your goal.

## Clock and saves

Only booked shifts spend time. Change speed, pause or tap **Finish now** to reach the next decision at exactly the same cost. Returning to a saved shift pauses it. The game autosaves locally after decisions and workdays. Unconfirmed edits and workshop attempts are temporary.

The menu can export and import JSON saves, or copy and paste them. Saves stay in the current browser. Back them up when moving devices or clearing site data. The menu reports offline availability after the first online visit. A separate single-file edition, Garage-Years.html, works in browsers that support local HTML and JavaScript. Transfer the save separately.

## Development

Run the offline packer once after cloning to provide the downloadable edition and offline fallback. The web edition starts at index.html and uses plain JavaScript, CSS and Canvas. It needs no backend, network API or package installation. Use HTTPS or localhost for service worker support. The same files can live under a subdirectory. The worker is scoped to that directory.

Run these commands from the game folder with Node.js 22 or newer.

```sh
node tools/pack-offline.cjs
node --test tests/*.cjs
```

The offline packer embeds the graphics, font, styles and scripts. Run it after every game edit. The checked-in display font can be rebuilt with Python and fontTools using `python tools/font.py`.

## Scope of this build

Three genres, nine signature mechanics, six independent role settings, three difficulty settings, two distribution routes, three career goals and a repeatable garage career. The studio simulates the results of each project through test findings, critics, audiences, orders and cash flow. Later eras, multi-building expansion and AI-assisted production remain future work.
