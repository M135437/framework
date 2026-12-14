import { createApp, weave } from '../../framework/src/index.js';

function view(state) {
    const taskList = state.todos.length === 0
        ? weave('p', 'No tasks yet.')
        : weave('ul', state.todos.map((todo) => weave('li', todo.text)));

    return weave('section', { 'aria-labelledby': 'todo-title' },
        weave('h1', { id: 'todo-title' }, 'My TODOs'),
        taskList
    );
}

const app = createApp({
    initialState: { todos: [] },
    view,
});

app.mount(document.getElementById('app'));
