import { createApp, weave } from '../../framework/src/index.js';

function readTaskText(form) {
    const input = form.elements.namedItem('task');
    const text = input.value.trim();

    if (text === '') {
        input.value = '';
        input.reportValidity();
    }

    return text;
}

function TodoRow({ id, text }, setState) {
    const inputId = `edit-task-${id}`;
    const formId = `edit-form-${id}`;

    function editTask(event, form) {
        event.preventDefault();
        const updatedText = readTaskText(form);
        if (updatedText === '') return;

        setState((current) => ({
            ...current,
            todos: current.todos.map((todo) => (
                todo.id === id ? { ...todo, text: updatedText } : todo
            )),
        }));
        document.getElementById(`edit-toggle-${id}`).focus();
    }

    function deleteTask() {
        setState((current) => ({
            ...current,
            todos: current.todos.filter((todo) => todo.id !== id),
        }));
        document.getElementById('task-input').focus();
    }

    const editForm = weave('form', {
        id: formId,
        $properties: { hidden: true },
        submit: editTask,
    },
        weave('label', { for: inputId }, 'Edit task'), ' ',
        weave('input', { id: inputId, name: 'task', type: 'text', value: text, required: true }), ' ',
        weave('button', { type: 'submit' }, 'Save')
    );

    function toggleEdit(_event, button) {
        const isOpen = editForm.hidden;
        editForm.hidden = !isOpen;
        button.setAttribute('aria-expanded', String(isOpen));

        if (isOpen) editForm.elements.namedItem('task').focus();
    }

    return weave('li',
        weave('span', text), ' ',
        weave('button', {
            id: `edit-toggle-${id}`,
            type: 'button',
            title: 'Edit',
            'aria-label': `Edit task ${text}`,
            'aria-controls': formId,
            'aria-expanded': 'false',
            click: toggleEdit,
        }, '✎'), ' ',
        weave('button', {
            type: 'button',
            title: 'Delete',
            'aria-label': `Delete task ${text}`,
            click: deleteTask,
        }, '×'),
        editForm
    );
}

function view(state, setState) {
    function addTask(event, form) {
        event.preventDefault();
        const text = readTaskText(form);
        if (text === '') return;

        setState((current) => ({
            ...current,
            nextId: current.nextId + 1,
            todos: [...current.todos, { id: current.nextId, text }],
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
        : weave('ul', state.todos.map((todo) => TodoRow(todo, setState)));

    return weave('section', { 'aria-labelledby': 'todo-title' },
        weave('h1', { id: 'todo-title' }, 'My TODOs'),
        addForm,
        taskList
    );
}

const app = createApp({
    initialState: { todos: [], nextId: 1 },
    storageKey: 'dot-js:example-todos',
    view,
});

app.mount(document.getElementById('app'));
