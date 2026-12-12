import { withEvents } from "./events.js";
import { append, createText, createElement, setAttribute } from "./dom.js";

export function weaver(tagOrNode, ...children) {
    let element;
    if (tagOrNode instanceof Node) {
        element = tagOrNode;
    } else {
        element = createElement(tagOrNode);
    }

    let props = {};
    let childNodes = children;

    if (
        children[0] !== null &&
        typeof children[0] === 'object' &&
        !(children[0] instanceof Node)) {
        props = children[0];
        childNodes = children.slice(1);
    }
    const handlers = {};
    for (const [name, value] of Object.entries(props)) {
        if (typeof value === 'function') {
            // save this handler
            handlers[name] = value;
        } else if (value instanceof Node) {
            append(element, value);
        } else {
            setAttribute(element, name, value);

        }
    }
    withEvents(element, handlers);
    for (const child of childNodes) {
        if (child instanceof Node) {
            append(element, child);
        } else {
            append(element, createText(child));
        }

    }
    return element;
}