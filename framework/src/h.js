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
        !(children[0] instanceof Node) &&
        !Array.isArray(children[0])
    ) {
        props = children[0];
        childNodes = children.slice(1);
    }

    const handlers = {};

    for (const [name, value] of Object.entries(props)) {
        // custom identificator handling to avoid DOM element properties from getting turned to attributes in final else branch
        if (name === '$properties') {
            for (const [property, propertyValue] of Object.entries(value)) {
                if (!(property in element)) {
                    throw new Error(`Unknown DOM property: ${property}`);
                }
                element[property] = propertyValue;
            }
        } else if (typeof value === 'function') {
            // save function as handler
            handlers[name] = value;
        } else if (value instanceof Node) {
            append(element, value);
        } else {
            setAttribute(element, name, value);
        }
    }

    withEvents(element, handlers);

    function addChild(child) {
        // avoid turning null into string & an element out of the string
        if (child === null) {
            return;
        }

        if (Array.isArray(child)) {
            for (const nestedChild of child) {
                addChild(nestedChild);
            }
        } else if (child instanceof Node) {
            append(element, child);
        } else {
            append(element, createText(child));
        }
    }

    for (const child of childNodes) {
        addChild(child);
        }

    return element;
}