# 🧠 BrainBox — Quiz App with API Integration

Quiz game with questions loaded from an API: choose a category, difficulty and number of questions, answer against a timer, see your result.
Course project: **Web Programming and Design (Frontend)**, Ala-Too International University, group SCA-25A.

## Links

| What | Link |
|------|------|
| Live site | https://nagima465.github.io/quiz-app/ |
| GitHub repository | https://github.com/nagima465/quiz-app |
| Figma mockup | https://www.figma.com/design/VZJJAQGlae6Znzb4NJPETp/Quiz-App-with-API-Integration |
| Presentation (PDF) | https://nagima465.github.io/quiz-app/presentation.pdf |

## Features

- 6 categories, 3 difficulty levels, 5 / 10 / 15 questions
- 4 answer options in random order; the right answer is highlighted after you choose
- 20-second timer for every question (time out = wrong answer)
- Progress bar and live score
- Result screen with a review of every question
- Best result saved in `localStorage`
- Clear error messages: no internet, API not responding (10 s timeout), too many requests (the API allows 1 request per 5 s), not enough questions for the chosen settings, empty result
- "API connected / API unavailable" badge
- Responsive layout, browser tab icon (favicon)

## Technologies

- HTML5, CSS3 (Grid, Flexbox, variables)
- JavaScript (ES6+): `fetch`, `async/await`, `AbortController`, `setInterval`, `localStorage`
- API: [Open Trivia DB](https://opentdb.com/api_config.php) — free, no key needed

## Installation and launch

1. Download or clone the repository.
2. Open `index.html` in a browser, or use **Live Server** in VS Code.
3. Or run a local server: `python -m http.server 8000` and open http://localhost:8000

An internet connection is needed.

## Project structure

```
quiz-app/
├── index.html      # screens: start, loading, quiz, result
├── normalize.css   # small CSS reset
├── style.css       # styles and responsive layout
├── script.js       # logic, API, timer, score
└── README.md
```

## How it works (by function)

- `fetchQuestions` — request to the API (`AbortController`, 10 s), checks `response_code`, decodes text, shuffles answers
- `getErrorMessage` — turns an error into a clear message
- `startGame` — loads questions and starts the quiz
- `showQuestion`, `startTimer`, `choose`, `next` — one question: draw, timer, check the answer, go on
- `finish` — result, review, best score
- `loadBest`, `saveBest` — best result in `localStorage`

## API

`GET https://opentdb.com/api.php?amount=10&category=9&difficulty=easy&type=multiple&encode=url3986`

`response_code`: 0 — ok, 1 — not enough questions, 5 — too many requests.

## Author

Group SCA-25A, Ala-Too International University.
