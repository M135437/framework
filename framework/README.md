## dot-js<>frontend-framework WEAVE
A custom minimal framework serving as frontend building interface. WEAVE brings elements together to build components.
Named after project team lead (ET kangur - EN weaver. Pun intended).

### Architecture and design
- app.js `createApp` is the composition layer:  the store, DOM renderer, optional persistence, optional router, and event delegation get connected
- Required application inputs are `initialState` and `view`; `storageKey` and `router` enable optional features
- The view receives the current state and the store's `setState` function, and must return a DOM element
- Every changed state triggers a complete view render into the configured root
- Persistence listens to store updates independently from rendering and allows to persist state in browser

### Application flow and lifecycle
- After mounting, router synchronization and browser `popstate` handling keep optional URL state connected to the application store
- `mount(root)` first always cleans up an existing mount, while `unmount()` removes subscriptions and listeners and clears the root
- The design favours a small explicit data flow over hidden reactivity with the following flow: state change → subscribers → render → URL/storage synchronization


### Requirements
- A modern browser with support for JavaScript ES modules and DOM APIs
- Node.js and npm for installing dependencies and working with the repository
- JavaScript modules must be served over HTTP(S); opening `index.html` directly with a `file://` URL may not work, a lightweight static HTTP package *http-server* is included -- see usage instructions below

### State
State is kept in memory; optional persistence uses the browser's localStorage for the current origin (scheme, domain and port).
- state.js createStore takes initialState and manages it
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

### Component architecture
- Components should be written as JavaScript functions that return DOM nodes and then passing them as children.
- weave helper supports creating or extending DOM elements, applying attributes, event handlers, DOM properties and children (or child arrays).
- Components have no independent state, createApp state updates and renders the view.
- weave applies Array flattening when appending to Node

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
- See the [Router example](../example/demos/route.html).

### HTTP requests
- The HTTP examples use the Axios wrapper in `framework/src/webClient.js`.

### Installation instructions

1. Clone the repository and open it in a terminal:

```bash
git clone https://gitea.kood.tech/mihkelkangur/frontend-framework
cd frontend-framework
```

2. Install the project dependencies:

```bash/powershell
npm install

If PowerShell blocks npm install because script execution is disabled, run 
npm.cmd 
install instead.
```

The repository has no build or compilation step. Use the framework source directly from a JavaScript ES module.
See for section Getting Started for initial aid on how to import the required framework APIs from the framework source and get started.

### Run the examples locally

JavaScript modules need to be served over HTTP. From the project root, start a local static HTTP server:

```bash
npm run serve-localhost
```
The above only publishes the content locally. To expose to network address, use the following option:
```bash
npm run serve-network
```

Alternatively, open the project in VS Code, install the Live Server extension, right-click the example HTML file, and select Open with Live Server.

### Getting Started in a flash

See the existing [Getting started example](../example/demos/getting-started.html), or create `example/demos/getting-started.html` with the following content:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Getting started</title>
</head>
<body>
    <div id="app"></div>
    <script type="module">
        import { createApp } from '../../framework/src/app.js';
        import { append, createElement, createText } from '../../framework/src/dom.js';

        function view(state) {
            const root = createElement('div');
            const heading = createElement('h1');
            const message = createElement('div');
            append(heading, createText(state.title));
            append(message, createText(state.message));
            append(root, heading);
            append(root, message);
            return root;
        }

        const app = createApp({
            initialState: { title: 'Hello!', message: 'My first app' },
            view
        });
        app.mount(document.getElementById('app'));
    </script>
</body>
</html>
```

Serve the repository root over HTTP and open `/example/demos/getting-started.html` in a browser. Adjust the import paths if you place the HTML file elsewhere. `createApp` requires `initialState` and `view`; `storageKey` and `router` are optional.



See for further implementation details from this README.md and don't hesitate to contact the authors!

### Examples and (best) practices

Install dependencies with `npm ci` or `npm install` and serve the repository root over HTTP. Open [My TODOs](../example/index.html) for the application, or browse the [individual demos](../example/demos/).

To keep the examples short, we have mostly omitted try...catch error handling and other relevant coding efforts, although their use is recommended (especially for HTTP requests).

#### DOM helpers example

- See an example: [DOM helpers](../example/demos/dom-helpers.html)
The DOM helpers wrap native browser DOM APIs. For example, `createElement` creates an element and `append` adds a child to it:

```javascript
import { append, createElement, createText } from '../../framework/src/dom.js';

const heading = createElement('h1');
append(heading, createText('Hello, framework!'));

const appRoot = document.getElementById('app');
append(appRoot, heading);
```

The example also uses `setAttribute` and `setStyle` to add a class and an inline color. Other helpers wrap operations such as replacing an element's content with `replaceContent`.

#### State store example

- See an example: [State store](../example/demos/state.html)
- `createStore` can be used without `createApp`. The example subscribes to state changes and updates a count on screen when the button is clicked.
- `setState` replaces the whole state, so use an updater function and spread the current state when preserving other fields. Call the function returned by `subscribe` to unsubscribe; the example does this on `pagehide`.

```javascript
const store = createStore({ count: 0 });
const unsubscribe = store.subscribe(state => console.log(state.count));
store.setState(current => ({ ...current, count: current.count + 1 }));
unsubscribe();
```

#### Persistent state example

- See an example: [Persistent state](../example/demos/storage.html)
- Pass `storageKey` to `createApp` to load and save state in localStorage. The example increments or resets a counter and keeps its value after a reload.
- If no saved state can be loaded, the app starts from `initialState`. Omit `storageKey` for memory-only state.
- Command localStorage.removeItem('dot-js:example-todos'); can be used in devtools for clearing the persisted data for testing purposes

#### Events example

- See an example: [Events](../example/demos/events.html)
- The example declares a `submit` handler on a form with `weave`. It prevents the browser's default submission, reads the input from the form and updates the displayed message with `setState`.
- `createApp` sets up event delegation for `click` and `submit`; other events are attached directly. See the Events section above for handler details.


#### Weaving components
- See an example: [Weave a component](../example/demos/todo-component.html)
- Weave helper accepts HTML tags for creating new Nodes and is suitable for most element creations and management with mid-level complexity.
- weave also supports adding attributes, properties and handlers, and also appending children (single or nested arrays) to existing or new nodes.
- Use $properties for DOM properties such as checked.
- Example reusable component function making use of weave
```javascript
function TodoRow({ text, completed, onDelete }) {
    return weave('li',
        weave('input', {
            type: 'checkbox',
            $properties: { checked: completed },
        }),
        weave('span', text),
        weave('button', { click: onDelete }, 'Delete')
    );
}
```
The component can be appended to an existing Node via the same weave function:
```javascript
weave(app,
    TodoRow({
        text: 'Learn JavaScript',
        completed: false,
        onDelete: (event, button) => button.closest('li').remove()
    })
);
```
- When using weave without createApp, call delegateEvents(root) and retain its cleanup function.
Alternatively (preferrably) the component can be added as a view when initiating your application via createApp in the following manner:
```javascript
createApp({
    initialState: {
        todos: [{ id: 1, text: 'Learn JavaScript', completed: false }]
    },
    view: (state, setState) => weave('ul',
        state.todos.map(todo => TodoRow({
            text: todo.text,
            completed: todo.completed,
            onDelete: () => setState(current => ({
                ...current,
                todos: current.todos.filter(item => item.id !== todo.id)
            }))
        }))
    )
}).mount(document.getElementById('app'));
```
- Note - components have no independent state in this app. createApp handles state updates and reders the view. It is advisable to keep application data in the store and pass it into components or view,
- A state update replaces view's DOM, it is advisable to consider focus and input state loss possibility.
- custom $properties name should be used right before DOM propertios for _checked_ and other DOM properties not to confuse them as attributes and lose values, see function TodoRow example above for syntax.

#### Stateful todo app

- See an example: [Stateful todo app](../example/demos/todo-app.html)
- Unlike the standalone component example, this app keeps todos in `createApp` state. Each row receives a todo and callbacks to toggle completion or delete it.
- The callbacks use `map` and `filter` in state updater functions; the app then re-renders the list. Checkbox state is passed through `$properties.checked`.

#### HTTP request example

- See an example: [HTTP request](../example/demos/HTTP-request-example.html)
- The example mounts a loading message, awaits a GET request for a random todo, then updates state to display the response status and todo text.
- The import map resolves Axios from `node_modules`. The [random todo demo](../example/demos/web-client-random-todo.html) also displays request errors.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web client example</title>
</head>
<body>
    <h1>Random todo</h1>
    <div id="app"></div>

    <script type="importmap">
        {
            "imports": {
                "axios": "../../node_modules/axios/dist/esm/axios.js"
            }
        }
    </script>
    <script type="module">
        import { createApp } from '../../framework/src/app.js';
        import { append, createElement, createText } from '../../framework/src/dom.js';
        import { webRequest } from '../../framework/src/webClient.js';

        function view(state) {
            const root = createElement('div');
            append(root, createText(state.message));
            return root;
        }

        const app = createApp({
            initialState: { message: 'Loading...' },
            view
        });
        app.mount(document.getElementById('app'));

        const postResult = await webRequest('GET', 'https://dummyjson.com/todos/random');
        app.store.setState({ message: `HTTP status: ${postResult.status} - ${postResult.data.todo}` });
    </script>
</body>
</html>
```

#### Multiple views example
- See an example: [Multiple views](../example/demos/views.html)
- Set up object with functions that allow switching between a todo list, an about page, and a summary calculated from the shared todo state.
- Navigation buttons update `state.page`; the main view selects the corresponding function from the views object. This switches views through state rather than URL routing.
- Best to keep object and functions and state data separate. It may be plausible to set nearly everything up in your createApp() in minimal cases, but generally this would give a poor readability and trouble future refactor attempts.

#### Router example
- See an example: [Router](../example/demos/route.html)
- The example uses `createRouter` to keep the selected view ( ?page=${page} ) and todo filter ( ?filter=${filter} ) in URL parameters.
- Navigation buttons update the app state and browser history, while the current URL is displayed on the page.

### Performance

The framework has been measured to be performant at rendering DOM sizes considered by Chrome Lighthouse warning and error levels of ~800 DOM elements and ~1400 DOM elements (as advised in https://developer.chrome.com/docs/lighthouse/performance/dom-size)
As the framework is intended for Client Side Rendered (CSR) Single Page Applications (SPA), local element population and painting time was considered (network or server-side wait times not considered).
- Practical custom measurements were considered for local population and rendering, benchmarking against Chrome web.dev project Response-Animation-Idle-Load (RAIL) model and Interaction to Next Paint (INP) model:
- RAIL smooth 0-16ms, immediate 0-100ms, natural 100-1000ms, losing focus > 1000ms, frustrating > 10000ms  (https://web.dev/articles/rail#focus_on_the_user) and 
- INP Good < 200ms, Needs Improvement 200-500ms, Poor > 500ms (https://web.dev/articles/optimize-inp)
- CPU Throttling was done on Chrome devtools, simulating 1 vCPU (4x slowdown applied on a 4 core 2,6Ghz AMD Ryzen processor). This would bring the performance close to hardware still minimally filling Windows 10 versions that have not yet run out of scope.
- The [performance benchmark](../example/demos/performance_test.html) measures two operations.
- "Measure populate" - measure time between emtpy list and filled list, conditioned by screen refresh rate (two cycles at 60Hz minimally ~2x16.7ms=~33,4ms or slightly below, first waiting for frame checkpoint and then wait callbacks of the two next frames), starting and ending with refresh frame
- "Measure full re-render" - measure full render (store update) after list is already visible (measure starts immediately at click and, not waitinf for frame update,)

Test results at suggested DOM sizes:
#### Performance at Lighthouse warning level ~800 DOM nodes
Performance across 10 repetitions.

| Operation | Statistic | Synchronous render | Through next paint | Row elements | All elements in #app |
| --- | --- | ---: | ---: | ---: | ---: |
| Initial mount | Average | 16.45 ms | 96.79 ms | 800 | 833 |
|  | Median | 16.65 ms | 97.45 ms |  |  |
|  | Range (min-max) | 13.2-19.5 ms | 76-113.4 ms |  |  |
| Empty to 800 rows | Average | 11.96 ms | 72.5 ms | 800 | 833 |
|  | Median | 11.3 ms | 72.8 ms |  |  |
|  | Range (min-max) | 10.5-15.1 ms | 62.4-81.5 ms |  |  |
| State-driven full re-render | Average | 22.09 ms | 75.75 ms | 800 | 833 |
|  | Median | 23.2 ms | 78.6 ms |  |  |
|  | Range (min-max) | 10.4-25 ms | 41.4-85.1 ms |  |  |

Across the 10 recordings, "Measure populate" down-throttled Google Chrome Devtools INP averaged 46 ms (median and range not saved) (= INP Good).

"Measure full re-render" down-throttled Google Chrome Devtools INP averaged 70.4 ms (median 72 ms, range 64-80 ms) (= INP Good).

#### Performance at Lighthouse error level ~1400 DOM nodes
Performance across 10 repetitions

| Operation | Statistic | Synchronous render | Through next paint | Row elements | All elements in #app |
| --- | --- | ---: | ---: | ---: | ---: |
| Initial mount | Average | 22.2 ms | 95.0 ms | 1,400 | 1,433 |
|  | Median | 21.75 ms | 90.3 ms |  |  |
|  | Range (min-max) | 18.8-27.1 ms | 86.2-114.5 ms |  |  |
| Empty to 1,400 rows | Average | 18.5 ms | 94.1 ms | 1,400 | 1,433 |
|  | Median | 19.2 ms | 92.55 ms |  |  |
|  | Range (min-max) | 14.5-20.9 ms | 67.8-135.4 ms |  |  |
| State-driven full re-render | Average | 23.6 ms | 82.5 ms | 1,400 | 1,433 |
|  | Median | 20.3 ms | 68.6 ms |  |  |
|  | Range (min-max) | 16.9-47.4 ms | 64.3-150.9 ms |  |  |

"Measure populate" down-throttled Google Chrome Devtools measured INP values were in range 40-80 ms with an average of 62 ms (= INP Good).

"Measure full re-render" down-throttled Google Chrome Devtools measured INP values were in range 94-144 ms with an average of 126 ms (= INP Good).

RAIL performance was not measured and the included test methods are questionable for comparison, but we can see that render times would correlate with RAIL categories "immediate" and "natural"

### Authors and licencing
© 2026 Mihkel Kangur, Kadri Ivanson, Mihkel Truup. All rights reserved.
Use, reproduction, distribution, modification, and reuse of this work are permitted only with the author's prior consent.

The work may be used free of charge with the author's permission. Please contact the author to request permission for use.

The author's name and the original source must be credited whenever the work is used.
