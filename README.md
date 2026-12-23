# Calculator

A calculator with three themes and full keyboard support. Built with React.

![Calculator in its light theme](docs/desktop.png)

## Features

- Works with the mouse, touch or keyboard (Backspace deletes, Escape resets)
- Chains sums from left to right, like a pocket calculator
- Light, dark and neon themes, remembered between visits
- Explains division by zero instead of showing `Infinity`

## Run it

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Use `npm test` to run the tests, `npm run lint` to check the code and `npm run build` to build the site.

## Decisions

- **One reducer holds all the rules.** `src/lib/calculator.js` takes the current state and an action, and returns the next state. It can be tested without drawing anything on screen.
- **Results are rounded to 12 digits.** This hides binary fraction errors, so 0.1 + 0.2 shows 0.3.
- **Themes are CSS variables.** Switching theme changes one attribute on the page.

The design is based on a [Frontend Mentor](https://www.frontendmentor.io) challenge.
