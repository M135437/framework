import { withEvents
 } from "./events";
 import { append, createText, createElement} from "./dom";

 export function h (tagName;...children) {
    const element = createElement (tagName);
    for (const child of children) {
        append(element, createText(child));
    }
    return element;
 }