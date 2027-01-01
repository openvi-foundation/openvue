/**
 *
 * Utils module
 *
 * @module utils
 *
 */
/**
 * Blocks the scroll of the body until every owner has released it.
 * @param {object} owner - What needs the block, such as a component instance.
 */
export declare function blockBodyScroll(owner?: object): void;
/**
 * Releases the block of the given owner. Does nothing if the owner does not hold one.
 * @param {object} owner - The owner that was passed to blockBodyScroll.
 */
export declare function unblockBodyScroll(owner?: object): void;
