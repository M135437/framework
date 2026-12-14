import { createApp, createRouter, weave } from '../../framework/src/index.js';

const initialState = { todos: [], nextId: 1, page: 'all' };
const taskFilters = {
    all: {
        label: 'Show all',
        emptyMessage: 'No tasks yet.',
        selectTasks: (todos) => todos,
    },
    todo: {
        label: 'To do',
        emptyMessage: 'No tasks to do.',
        selectTasks: (todos) => todos.filter((todo) => !todo.completed),
    },
    done: {
        label: 'Completed',
        emptyMessage: 'No completed tasks yet.',
        selectTasks: (todos) => todos.filter((todo) => todo.completed),
    },
};

const pageRouter = createRouter({ keys: ['page'] });
const router = {
    ...pageRouter,
    getStateFromUrl(state) {
        const restored = pageRouter.getStateFromUrl({ ...initialState, ...state });
        return Object.hasOwn(taskFilters, restored.page)
            ? restored
            : { ...restored, page: initialState.page };
    },
};

function readTaskText(form) {
    const input = form.elements.namedItem('task');
    const text = input.value.trim();

    if (text === '') {
        input.value = '';
        input.reportValidity();
    }

    return text;
}

function TodoRow({ id, text, completed = false }, setState, page) {
    const inputId = `edit-task-${id}`;
    const formId = `edit-form-${id}`;
    const checkboxId = `complete-task-${id}`;

    function updateTask(changes) {
        setState((current) => ({
            ...current,
            todos: current.todos.map((todo) => (
                todo.id === id ? { ...todo, ...changes } : todo
            )),
        }));
    }

    function editTask(event, form) {
        event.preventDefault();
        const updatedText = readTaskText(form);
        if (updatedText === '') return;

        updateTask({ text: updatedText });
        document.getElementById(`edit-toggle-${id}`).focus();
    }

    function deleteTask() {
        setState((current) => ({
            ...current,
            todos: current.todos.filter((todo) => todo.id !== id),
        }));
        (document.getElementById('task-input') ?? document.getElementById(`filter-${page}`)).focus();
    }

    function toggleCompleted(event) {
        updateTask({ completed: event.currentTarget.checked });
        (document.getElementById(checkboxId) ?? document.getElementById(`filter-${page}`)).focus();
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
        weave('label',
            weave('input', {
                id: checkboxId,
                type: 'checkbox',
                $properties: { checked: completed },
                change: toggleCompleted,
            }), ' ',
            weave('span', text)
        ), ' ',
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
    function selectPage(page) {
        if (state.page === page) return;

        const url = new URL(window.location.href);
        url.search = router.getUrlFromState({ page });
        window.history.pushState(null, '', url);
        setState((current) => ({ ...current, page }));
        document.getElementById(`filter-${page}`).focus();
    }

    function addTask(event, form) {
        event.preventDefault();
        const text = readTaskText(form);
        if (text === '') return;

        setState((current) => ({
            ...current,
            nextId: current.nextId + 1,
            todos: [...current.todos, { id: current.nextId, text, completed: false }],
        }));
        document.getElementById('task-input').focus();
    }

    const filters = weave('nav', { 'aria-label': 'Task filters' },
        Object.entries(taskFilters).flatMap(([page, { label }]) => [
            weave('button', {
                id: `filter-${page}`,
                type: 'button',
                'aria-pressed': String(state.page === page),
                click: () => selectPage(page),
            }, label), ' ',
        ])
    );

    const addForm = state.page === 'done' ? null : weave('form', { submit: addTask },
        weave('p',
            weave('label', { for: 'task-input' }, 'New task'), ' ',
            weave('input', { id: 'task-input', name: 'task', type: 'text', required: true }), ' ',
            weave('button', { type: 'submit' }, 'Add')
        )
    );

    const filter = taskFilters[state.page];
    const visibleTasks = filter.selectTasks(state.todos);
    const taskList = visibleTasks.length === 0
        ? weave('p', filter.emptyMessage)
        : weave('ul', visibleTasks.map((todo) => TodoRow(todo, setState, state.page)));

    return weave('section', { 'aria-labelledby': 'todo-title' },
        weave('h1', { id: 'todo-title' }, 'My TODOs'),
        addForm,
        filters,
        taskList
    );
}

const app = createApp({
    initialState,
    storageKey: 'dot-js:example-todos',
    view,
    router,
});

app.mount(document.getElementById('app'));
