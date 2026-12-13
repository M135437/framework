import { clear, replaceContent } from './dom.js';
import { delegateEvents } from './events.js';
import { createStore } from './state.js';
import { loadState, saveState } from './storage.js';

export function createApp({ initialState, view, storageKey, router }) {
    const shouldPersist = storageKey !== undefined;
    const persistedState = shouldPersist ? loadState(storageKey, initialState) : initialState;
    const startingState = router ? router.getStateFromUrl(persistedState) : persistedState;
    const store = createStore(startingState);

    if (shouldPersist) {
        store.subscribe((state) => {
            try {
                saveState(storageKey, state);
            } catch (error) {
                console.warn('Could not save application state.', error);
            }
        });
    }

    let dispose;

    function mount(root) {
        unmount();

        const currentState = store.getState();

        function render(state) {
            replaceContent(root, view(state, store.setState));
        }

        render(currentState);

        const removeEventListeners = delegateEvents(root);
        const unsubscribeRender = store.subscribe(render);
        const unsubscribeRouter = router
            ? store.subscribe(router.syncStateToUrl)
            : () => {};

        if (router) {
            router.syncStateToUrl(currentState);
        }

        // listen back & forward events from the browser
        const unlistenPopstate = router
            ? router.setupPopstateListener(
                store,
                initialState,
                (state) => router.getStateFromUrl(state)
            )
            : () => {};

        dispose = () => {
            unsubscribeRender();
            unsubscribeRouter();
            removeEventListeners();
            unlistenPopstate();
            clear(root);
        };
    }

    function unmount() {
        const cleanup = dispose;
        dispose = undefined;
        cleanup?.();
    }

    return { store, mount, unmount };
}

