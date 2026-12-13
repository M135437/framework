const allowedMethods = Object.freeze({
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    PATCH: "PATCH",
    DELETE: "DELETE"
});

export async function webRequest(method, url, body, config, timeout) {

    if (typeof method !== "string" || !method.trim()) {
        throw new Error("Invalid or missing HTTP method");
    };
    const requestMethod = method.trim().toUpperCase();

    if (!Object.values(allowedMethods).includes(requestMethod)) {
        throw new Error(`Unsupported HTTP method: ${method}. Did you want to GET, POST, PUT, PATCH or DELETE?`);
    };
    if (!url || typeof url !== "string" || !url.trim()) {
        throw new Error('Invalid or missing URL');
    };
    if (config !== undefined && (config === null || typeof config !== "object" || Array.isArray(config))) {
        throw new Error("Config must be an object");
    };

    const requestBody = body === undefined ? config?.data : body;
    const requestTimeout = timeout ?? config?.timeout ?? 14999;
    if (!["GET", "DELETE"].includes(requestMethod) && !requestBody) {
        console.log(`Warning! HTTP method ${requestMethod} called with no body.`)
    };

    if (!Number.isInteger(requestTimeout) || requestTimeout <= 0) {
        throw new Error("Timeout must be a positive integer or undefined");
    };

    try {
        const { default: axios } = await import('axios');

        return await axios.request({
            ...config,
            method: requestMethod,
            url: url,
            data: requestBody,
            timeout: requestTimeout
        }
        );

    } catch (error) {
        if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
            throw new Error(`Request timed out after ${requestTimeout}ms`);
        }

        throw error;
    }
};
