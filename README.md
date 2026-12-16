# Frontend cases

Small working projects, each built around one problem that usually goes wrong in real products. Open them, try to break them, read the code.

| Project           | What is hard about it                                                                                             | Try it                                            | Code                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| Slow table, fixed | 10,000 rows, search on every key press, waits measured in your browser                                            | [Open](https://creator-woow.github.io/table/)     | [table-comparison](src/widgets/table-comparison) |
| Ticket sale       | 10,000 seats on a canvas, 24,000 simulated buyers, seat holds with a timer, a fallback when a seat is taken first | [Open](https://creator-woow.github.io/tickets/)   | [ticket-sale](src/widgets/ticket-sale)           |
| Fleet map         | 100,000 moving vehicles drawn with WebGL, pick and follow any of them                                             | [Open](https://creator-woow.github.io/fleet/)     | [fleet-map](src/widgets/fleet-map)               |
| Live board        | A million price updates a second from a web worker, heatmap, table that keeps its order while you point at it     | [Open](https://creator-woow.github.io/board/)     | [live-board](src/widgets/live-board)             |
| Log search        | A million lines searched as you type, regular expressions that can't hang the page, context around a match        | [Open](https://creator-woow.github.io/logs/)      | [log-explorer](src/widgets/log-explorer)         |
| Spreadsheet       | Own formula language, 40,000 formulas, only dependent cells recalculate, undo, paste from Excel                   | [Open](https://creator-woow.github.io/sheet/)     | [formula-sheet](src/widgets/formula-sheet)       |
| Messy file import | 50,000 rows read in a web worker, column matching, mixed dates and amounts, duplicates, fixes in place            | [Open](https://creator-woow.github.io/import/)    | [customer-import](src/widgets/customer-import)   |
| Job planner       | Drag, resize, keyboard, undo, no double bookings, two people editing the same job                                 | [Open](https://creator-woow.github.io/planner/)   | [job-planner](src/widgets/job-planner)           |
| Sensor chart      | 525,600 readings, zoom to the minute, spikes and outages stay visible                                             | [Open](https://creator-woow.github.io/sensors/)   | [sensor-explorer](src/widgets/sensor-explorer)   |
| Customer chat     | Drafts, unread messages, read receipts, messages that send themselves after a lost connection                     | [Open](https://creator-woow.github.io/chat-demo/) | [chat](src/widgets/chat)                         |

All data is generated and the servers are simulated in the browser.

## Stack

React 19, Next.js (App Router, static export), TypeScript, Tailwind CSS, Ant Design, Chart.js, nuqs, react-virtuoso. The code follows Feature-Sliced Design: `app` holds routes, `src` holds pages, widgets, entities and shared code.

## Run it

```sh
yarn
yarn dev
```

Built by [Danil Ekkert](https://creator-woow.github.io/), frontend engineer.
