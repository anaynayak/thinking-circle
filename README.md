# Thinking Circle

A static page for running Nancy Kline Thinking Environment rounds in online meetings:
participants sit in a circle, each gets the floor in turn, and a timer counts their time.

The link holds all the settings, so a URL is a reusable meeting:

```
index.html?n=Asha&n=Ben&n=Chen&mins=3&q=What+do+we+most+need+to+think+about%3F
```

1. `n` - one per participant, in seating order.
2. `mins` - minutes per turn (default 3).
3. `q` - the question for the round.

Edit these in the Settings panel and press "Save & copy link".

The timer runs in the facilitator's browser only. Share your screen so everyone sees it.
When a turn runs over, the timer turns colour and counts up instead of cutting the speaker off.

## Develop

No build step. Serve the folder (ES modules need http, not `file://`):

```sh
python3 -m http.server
node test.mjs
```

Deployed with GitHub Pages from the `main` branch root.
