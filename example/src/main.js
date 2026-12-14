import { createApp, weave } from '../../framework/src/index.js';

function view(state, setState) {
    function addTask(event, form) {
        event.preventDefault();
        const input = form.elements.namedItem('task');
        const text = input.value.trim();

        if (text === '') {
            input.value = '';
            input.reportValidity();
            return;
        }

        setState((current) => ({
            ...current,
            todos: [...current.todos, { text }],
        }));
        document.getElementById('task-input').focus();
    }

    const addForm = weave('form', { submit: addTask },
        weave('label', { for: 'task-input' }, 'New task'), ' ',
        weave('input', { id: 'task-input', name: 'task', type: 'text', required: true }), ' ',
        weave('button', { type: 'submit' }, 'Add')
    );

    const taskList = state.todos.length === 0
        ? weave('p', 'No tasks yet.')
        : weave('ul', state.todos.map((todo) => weave('li', todo.text)));

    return weave('section', { 'aria-labelledby': 'todo-title' },
        weave('h1', { id: 'todo-title' }, 'My TODOs'),
        addForm,
        taskList
    );
}

const app = createApp({
    initialState: { todos: [] },
    view,
});

app.mount(document.getElementById('app'));
