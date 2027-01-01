/**
 * Checks if focus moved to an element unrelated to the component, so closing its overlay should not take it back.
 * Focus on the body or on a parent of the component or its overlay does not count, since a click inside them can cause it.
 */
export default function hasFocusMovedAway(el, overlay) {
    // in a shadow DOM, document.activeElement is the host element
    const activeElement = el.getRootNode().activeElement ?? document.activeElement;

    if (!activeElement || activeElement === document.body) return false;

    return ![el, overlay].some((element) => element && (element.contains(activeElement) || activeElement.contains(element)));
}
