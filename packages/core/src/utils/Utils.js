export * from '@openuxkit/utils';
export { default as ConnectedOverlayScrollHandler } from './ConnectedOverlayScrollHandler';
export { default as HelperSet } from './HelperSet';
export { default as OverlayRegistry } from './OverlayRegistry';
export { default as SafeTriangle } from './SafeTriangle';
export { default as UniqueComponentId, uuid } from './UniqueComponentId';

// Object.hasOwn() is missing in browsers that 1.x supported (Safari < 15.4).
export function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
}

const kebabNames = new Map();

function toKebabProp(prop) {
    let name = kebabNames.get(prop);

    if (name === undefined) {
        name = prop.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
        if (kebabNames.size >= 256) kebabNames.clear();
        kebabNames.set(prop, name);
    }

    return name;
}

export function getVNodeProp(vnode, prop) {
    if (vnode) {
        let props = vnode.props;

        if (props) {
            const kebabProp = toKebabProp(prop);
            let propName = hasOwn(props, kebabProp) ? kebabProp : prop;

            // props are declared on the component itself (<script setup>) or on the class it extends (Options API)
            const definition = vnode.type.props?.[prop] ?? vnode.type.extends?.props?.[prop];

            return definition?.type === Boolean && props[propName] === '' ? true : props[propName];
        }
    }

    return null;
}
