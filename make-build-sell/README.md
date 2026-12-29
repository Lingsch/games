# Make, Build, Sell • Garage Years

[Play version 0.2 on GitHub Pages](https://lingsch.github.io/games/make-build-sell/). This portrait-first studio simulation starts in January 1977 with $2,400, a founder and a garage. The title is provisional.

## Try Ricochet

1. Choose **Start a project** and **Hands-on**. The default concept is a shooter built around bank shots. Tap **Back** to revisit earlier screens or **×** to return to the studio. Booked shifts and purchases are final.
2. Arrange the opening round. Tap two beats to swap them. Test it and see which step loses players in a 20-person trial. A perfect opening saves two workdays and improves the design review.
3. While the crew works, try **Earn a parts rebate**. Fit components within the CPU and memory limits to earn up to $160 once per game. The offer ends when the artwork is finished.
4. Choose **Program the game**, then **Write & test the rules**. The four lines reset a counter, change it on an event, gate an action and calculate the result. Tap the gold fields to edit. Run eight tests and compare the actual and expected counter on each event. Ricochet should pay 10 on a direct hit and 40 after two bounces. A direct shot cannot penetrate a shield.
5. Passing every test saves two days, earns a stronger technical review and stores the routine for later games using the same mechanic. The delegation button shows the crew’s expected work quality and time. Revisit **Team & roles** to set your involvement separately for each job.
6. When you do hands-on work and keep control of testing, programming pauses for a field test. Spend $45 to clarify the controls, pay $75 to secure an operator order or keep your cash. Perfect code secures two demo orders. You can plan the test early.
7. Choose art and sound, then use the lab to fix an outstanding problem. Manufacture for a larger share of sales or license for immediate cash plus royalties. Fill orders or clear stock before starting a new arcade title.

## Build a home division

Ship two arcade titles and save $1,800 to move into the brick loft through **Build**. Existing staff, gear, techniques and orders transfer. Rent increases daily overhead by $5. The move is optional.

Adapt a title for Ember 8 or buy the $850 adapter kit for Vista 16. Choose an edition, map a controller or hand it to the team, then compare offers. Orchid leaves both platforms open. Summit pays a larger signing fee in exchange for exclusive home rights to that title. Self-publishing lets you set price and quantity. Unsold cartridges clear at $2 each. The $1,350 press reduces unit cost by $2. Look under **Games** for reviews and financial results.

## Clock and saves

Only booked shifts spend time. **Next decision** advances to the next choice, including mid-shift field tests. It costs the same number of days as waiting. Work pauses when you return to a saved shift. Unconfirmed workshop edits last only during the session.

Version 0.2 reads original garage saves. The menu can export and import JSON saves or copy and paste them. Progress stays in this browser. Back it up before moving devices or clearing site data. The menu reports offline availability after an online visit. The downloadable Garage-Years.html also runs in browsers that support local HTML and JavaScript. Transfer the save separately.

## Development

The web edition starts at index.html and uses plain JavaScript, CSS and Canvas. It needs no server API or package installation. Use HTTPS or localhost for service worker support. The worker is scoped to the game directory.

Run these commands in the game folder with Node.js 22 or newer. Rebuild and commit the single-file edition with every release.

```sh
node tools/pack-offline.cjs
node --test tests/*.cjs
```

The packer embeds graphics, fonts, styles and scripts. The display font can be rebuilt with Python and fontTools using `python tools/font.py`.

## Scope

Three genres, nine signature mechanics, six role settings, three difficulty levels, three career goals, two workplaces and two home consoles. The studio simulates each game through tests, reviews, audience demand, orders and cash flow. Later eras, larger campuses and AI-assisted production remain future work.
