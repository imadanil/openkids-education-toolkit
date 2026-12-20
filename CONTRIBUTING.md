# Contributing

Help is welcome from teachers, parents and developers. You don't need to write code: an issue that says "my class got stuck here" is very useful.

Please be kind and patient with each other. Never post a child's name, photo, work or other personal details in an issue or pull request.

## Add words

Open `js/words.js` and add an entry to the right list:

```js
['🐟', 'fish'],
```

Choose a picture that most children would name with exactly that word. Words with 3 letters are easy, 4 or 5 are medium, and 6 or more are hard. Don't use a word or picture that is already in any list. `npm test` checks all of this except the first part.

## Where things are

| File | What it does |
| --- | --- |
| `js/core.js` | Makes questions and answers. No page code, so it can be tested |
| `js/app.js` | Shows activities and reacts to answers |
| `js/draw.js` | Draws shapes and clocks |
| `js/words.js` | Word lists |
| `js/worksheets.js` | Printable sheets |
| `tests/core.test.js` | Tests for `core.js` and the word lists |

## Add an activity

1. In `js/core.js`, write a function that takes a level and a random function, and returns a question with `answer` and four `options`.
2. Add tests for it in `tests/core.test.js`.
3. In `js/app.js`, add it to `ACTIVITIES` with its title, starting age, colour, and how to ask, show and explain a question. It then appears on the home page.

## What we keep to

- No accounts, ads, tracking, or files loaded from other websites.
- It must work by opening `index.html` from a folder, with no server or build step.
- A wrong answer always leads to help and another try.
- No timers, streaks or rewards that push a child to keep playing.
- Everything works with a keyboard and a screen reader, and nothing depends on colour alone.
