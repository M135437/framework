## dot-js<>frontend-framework
A custom minimal framework serving as frontend building interface.

### Architecture and design
- app.js `createApp` is the composition layer:  the store, DOM renderer, optional persistence, optional router, and event delegation get connected
- Required application inputs are `initialState` and `view`; `storageKey` and `router` enable optional features
- The view receives the current state and the store's `setState` function, and must return a DOM element
- Every changed state triggers a complete view render into the configured root
- Persistence listens to store updates independently from rendering and allows to persist state in browser
- After mounting, router synchronization and browser `popstate` handling keep optional URL state connected to the application store
- `mount(root)` first always cleans up an existing mount, while `unmount()` removes subscriptions and listeners and clears the root
- The design favors a small explicit data flow over hidden reactivity with the following flow: state change → subscribers → render → URL/storage synchronization

### State
State is kept in browser's localStorage origin (mix of http/https, domain, port if applied)
- state.js createStore take in initialState and manages it
- persisting state is ON if parameter storageKey is filled, OFF if undefined
- storage.js arranges loading and  saving state data from and to browser's localStorage, allowing usage of multiple keys:
    example `localStorage.language`
- failed `localStorage` writes get logged as warnings in the console without stopping the application

### DOM
- dom.js is set up as a small wrapper around native browser DOM APIs; it creates elements and text nodes, appends children, replaces or clears root content, changes attributes and inline styles, and adds event listeners
- the framework does not use a virtual DOM or compile templates; views return real DOM elements
- `replaceContent(root, element)` keeps one application root and replaces all its children on every state update, so the application does not need to calculate DOM diffs
- the view may return one DOM element at a time; use a wrapper element if the view needs several siblings
- full-root rendering may reset native element state, focus, text selection, and form cursor position
- DOM helpers are browser-only and do not provide server-side rendering

### Events
- `withEvents(element, handlers)` attaches handlers declared alongside the DOM element
- `click` and `submit` use event delegation: app.js registers one listener per delegated event on the application root and events.js follows the event path to find matching handlers
- other events, such as `input`, `change`, and `keydown`, are attached directly to their elements
- multiple handlers registered for the same delegated element and event are all invoked; propagation stops at the application root or when the event is canceled
- event handlers receive `(event, element)`, and function handlers use the target element as `this`
- delegated behavior currently supports only `click` and `submit`; unsupported delegated functionality should use direct DOM listeners or native propagation

### Router
- Simplified routing, supporting URL params
- createRouter takes in an object (array not handled) that can be empty or contains params for URL config
- Uses URLSearchParams() inbuilt object type to follow URL encoding (example ('name', 'John Doe') gets encoded to 'name=John+Doe', adds '&' between parameters and adds parameters in key value pairs, '?' needs to be added manually in front of the param query).

### Requirements
- A modern browser with support for JavaScript ES modules and DOM APIs
- Node.js and npm for installing dependencies and working with the repository
- JavaScript modules must be served over HTTP(S); opening `index.html` directly with a `file://` URL may not work

### Installation instructions

1. Clone the repository and open it in a terminal:

```bash
git clone https://gitea.kood.tech/mihkelkangur/frontend-framework>
cd frontend-framework
```

2. Install the project dependencies:

```bash
npm install
```

The repository has no build or compilation step. Use the framework source directly from a JavaScript ES module.
See for section Getting Started for initial aid on how to import the required framework APIs from the framework source and get started.

### Example usage case installation
- stub placeholder, needs update and input

### Getting Started in a flash

#### Set up folder structure for your frontend and implement our framework
On a storage drive reachable to both your JavaScript frontend application and our framework, create a folder.
Example To-Do app in an adjacent folder:
```bash
mkdir todoapp
cd todoapp
code index.html
mkdir src
```
Connect your app to our framework
```bash
code todoapp.js
```
```javascript
import { createApp, withEvents } from '../../framework/src/index.js';
```
Adjust the relative import path if the application entry file is in another folder.

#### Initiate your app
```bash
code todoapp.js
```
Start with configuring your application by feeding createApp function minimally two parameters:
- initialState and
- view,
Optionally also include either or both of the following parameters:
- storageKey and
- router.
```javascript
const myToDoApp = createApp({
    initialState: {
        // initialState contents, such as filters, default values etc
        // typically, you might include an example task:
        // tasks: [
            {id: 1, text: 'Receive congratulations upon your arrival', done: true}
        ]
    },
    view,
    storageKey: 'todo-app-data',
    todoRouter
})
```
If you wish to configure URL pathname routing, please first set up a router with your allowed parameters and feed it in your createApp call, otherwise skip router param when calling createApp.
```javascript
// define before calling createApp()
const todoRouter = createRouter({
    keys: ['filter','search','language']
})
```

See for further implementation details from this README.md and don't hesitate to contact the authors!

### Best practices

- stub placeholder, needs update and input

### Performance

- stub placeholder, needs update and input, also performance tests to be added

### Authors and licencing
© 2026 Mihkel Kangur, Kadri Ivanson, Mihkel Truup. All rights reserved.
Use, reproduction, distribution, modification, and reuse of this work are permitted only with the author's prior consent.

The work may be used free of charge with the author's permission. Please contact the author to request permission for use.

The author's name and the original source must be credited whenever the work is used.