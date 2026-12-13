export function createRouter(urlConfig = {}) {

    // get URL path from state (build without domain/origin)
    function getUrlFromState(state) {
        const params = new URLSearchParams();  // use the built-in API to encode query parameters
        
        const keysToInclude = urlConfig.keys || [];
        
        keysToInclude.forEach(key => {
            const value = state[key];
            // Include only values not undefined, not null or empty strings
            if (value !== undefined && value !== null && value !== '') {
                params.append(key, value);
            }
        });
        
        const query = params.toString();
        return query ? `?${query}` : '';
    }

        // get state from URL query params
    function getStateFromUrl(defaultState) {
        const params = new URLSearchParams(window.location.search); // example: this + https://example.com/products?search=phone&page=2&category=electronics .toString would give us "search=phone&page=2&category=electronics"
        const result = { ...defaultState };
        const allowedKeys = urlConfig.keys ?? [];

        // update only existing (default) params to state
        for (const [key, value] of params.entries()) {
            if (allowedKeys.includes(key) && Object.hasOwn(result, key)) {
                result[key] = value;
            }
        }
        
        return result;
    }

        // Update URL based on current state via History API
    function syncStateToUrl(state) {
        const newUrl = getUrlFromState(state);
        const currentUrl = window.location.search;
        
        if (newUrl === currentUrl) { return; }

        const url = new URL(window.location.href);
        url.search = newUrl;
        window.history.replaceState(state,'',url);
    }

        // get current URL + search params via Browser Web API
    function getCurrentPath() {
        return window.location.pathname + window.location.search;
    }

        // set up listener for browser popstate events (back & forward buttons)
     function setupPopstateListener(store, initialState, parseUrl) {
        if (initialState === undefined) {
            initialState = store.getState();
        }
        if (parseUrl === undefined) {
            parseUrl = getStateFromUrl;
        }

        function handlePopstate(event) {
            const stateWithDefaults = { ...(event.state ?? store.getState()) };

            for (const urlKey of urlConfig.keys ?? []) {
                if (Object.hasOwn(initialState, urlKey)) {
                    stateWithDefaults[urlKey] = initialState[urlKey];
                }
            }

            store.setState(parseUrl(stateWithDefaults));
        }

        window.addEventListener('popstate', handlePopstate);
        return () => window.removeEventListener('popstate', handlePopstate);
    }


    return {
        getUrlFromState,
        getStateFromUrl,
        syncStateToUrl,
        getCurrentPath,
        setupPopstateListener
    };
}
