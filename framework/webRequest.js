import axios from 'axios';

const allowedMethods = Object.freeze({
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    PATCH: "PATCH",
    DELETE: "DELETE"
});

export async function webRequest (method, url, body, config, timeout){
    const requestTimeout = timeout ?? 14999;
    const requestMethod = method.trim().toUpperCase();
    if (!Object.values(allowedMethods).includes(requestMethod)) {
        throw new Error(`Unsupported HTTP method: ${method}. Did you want to GET, PUT, PATCH or DELETE?`)
    };
    if (!url) {
        throw new Error('Missing URL');
    }
    
return axios.request({
        ...config,
        method: requestMethod,
        url: url,
        data: body,
        timeout: requestTimeout
        }
    );
};

// example usage
 const getToDoItem = await webRequest("get","https://dummyjson.com/todos/random");
 console.log(getToDoItem.data.todo);