import { withEvents
 } from "./events";
 import { append, createText, createElement, setAttribute} from "./dom";

 export function h (tagName,...children) {
    const element = createElement (tagName);
let props = {};
let childNodes = children;

if (
    children[0] !== null &&
    typeof children[0] === 'object' &&
    !(children[0] instanceof Node)) {
    props = children[0];
    childNodes = children.slice(1);
}
for (const [name, value] of Object.entries(props)) {
    setAttribute(element, name, value);
}
    for (const child of childNodes) {
        if(child instanceof Node) 
            {append(element, child);
        }else {
        append(element, createText(child));
    }
    
 }
 return element;
}