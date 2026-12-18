# Thinking Circle

A static page for running Nancy Kline Thinking Environment rounds in online meetings:
participants sit in a circle, each gets the floor in turn, and a timer counts their time.

The link holds all the settings, so a URL is a reusable meeting:

```
index.html?n=Asha&n=Ben&n=Chen&mins=3&q=What+do+we+most+need+to+think+about%3F&q=What+do+you+appreciate%3F
```

1. `n` - one per participant, in seating order.
2. `mins` - minutes per turn (default 3).
3. `q` - one per round, in order. The last one repeats once they run out.
4. `fx` - what happens when a turn runs over: `colour` (default, timer turns amber), `none`, `glow`,
   `bubbles`, `petals`, `snails` (emoji drift up from the speaker's name), `cracks` (the screen cracks)
   or `giphy` ("time's up" GIFs). Effects escalate: they fire twice as often every quarter of a turn of
   overtime, the glow speeds up, and drifting emoji grow and turn into hourglasses, then alarm clocks.
5. `fxi` - the effect's contents, one per value: the emoji sequence for drifting effects (each later one
   takes over as overtime grows) or the GIF URLs (https only) for `giphy`. Settings prefills the defaults;
   only a changed list is written to the link.

Edit these in the Settings panel and press "Save & copy link". Saving keeps the current round
unless you changed the participants.

The timer runs in the facilitator's browser only. Share your screen so everyone sees it.
When a turn runs over, the timer turns colour and counts up instead of cutting the speaker off.

## Running a round

1. Click a name, or press Next, to give the floor. Space moves on in the current direction, the right arrow
   goes clockwise and the left arrow anticlockwise.
2. Pass (P) marks someone as passed and moves on. Once everyone has had a turn, click a passer to offer them
   the floor again.
3. A round ends only when you press Next again or New round. Stop (Esc) pauses and keeps your place.

## Thinking Pairs

Make a link with just the two names and send it to each pair (e.g. into breakout rooms). Next hands
over from thinker to listener; after both have had a turn, Next ends the round and Next again
starts the next one.

## Develop

No build step. Serve the folder (ES modules need http, not `file://`):

```sh
python3 -m http.server
node test.mjs
```

Round logic lives in `round.js` and URL settings in `config.js`, both DOM-free and tested by
`test.mjs`. `app.js` only renders and wires events.

Deployed with GitHub Pages from the `main` branch root.
