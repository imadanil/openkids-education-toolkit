# OpenKids Education Toolkit

Free learning activities and printable worksheets for children aged about 4 to 9. It runs in any modern web browser, works without an internet connection, and has no accounts, ads or tracking.

![The home page: seven activities shown as coloured counting rods, with longer rods for older children](docs/home.png)

## Use it

1. Choose **Code**, then **Download ZIP**, and unzip it.
2. Open `index.html`.

There is nothing to install. To use it on many computers, copy the folder to a USB stick or a shared drive.

## What's inside

| Activity | From age | What children practise |
| --- | --- | --- |
| Count | 4 | Counting up to 20, tapping each shape to keep track |
| Memory match | 5 | Reading a word and matching it to its picture |
| Patterns | 5 | Spotting the part that repeats and continuing it |
| Add and take away | 6 | Sums to 10, 20 and 100 |
| Spelling | 6 | Building words from mixed-up letters |
| Tell the time | 7 | Reading a clock, from o'clock to five minutes |
| Times tables | 8 | Tables from 2 to 12 |

The ages are a rough guide. Every activity has three levels.

`worksheets.html` prints adding, taking away, times tables and clock sheets, each with an answer page. Every sheet has a number, so you can print the same one again.

There is more detail in the [guide for teachers and parents](docs/for-teachers.md).

## How it treats children

- **A wrong answer gets help, not a penalty.** The child sees a hint, often drawn with counting rods, and tries again.
- **There are no timers, lives, streaks or prizes.**
- **Nothing is saved or sent.** A rule in each page tells the browser to block background connections, and the project loads no outside files.
- **It is built to be usable by everyone.** It works with a keyboard, describes pictures to screen readers, and never relies on colour alone. On devices with a built-in English voice, questions can be read aloud.

![An adding question with a hint that shows the two numbers as counting rods placed end to end](docs/hint.png)

## Status

This is version 0.1, a first release. Automated tests check the questions and answers, but it has not been tried out in a classroom or reviewed by a teacher yet. If you use it with children, please [open an issue](../../issues) and say what worked and what didn't.

It is in English only. Ideas for what could come next:

- Other languages, including right-to-left ones
- Larger word lists, checked by teachers
- Money, measuring and fractions

## Work on it

The project is plain HTML, CSS and JavaScript with no dependencies and no build step. The tests need Node.js 20 or later:

```sh
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how the code is laid out and how to add words or activities.

## Licence

The code is under the [MIT licence](LICENSE). The typeface is [Andika](https://software.sil.org/andika/), designed by SIL for people learning to read, under the [SIL Open Font License](fonts/OFL.txt).
