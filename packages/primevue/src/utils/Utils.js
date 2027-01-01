import { $dt } from '@openuxkit/styled';
import * as utils from '@openuxkit/utils';

// Everything that currently blocks the scroll. An owner can only release its own block, however often it does so.
const owners = new Set();
const DEFAULT_OWNER = {};

export function blockBodyScroll(owner = DEFAULT_OWNER) {
    if (owners.size === 0) {
        utils.blockBodyScroll({ variableName: $dt('scrollbar.width').name });
    }

    owners.add(owner);
}

export function unblockBodyScroll(owner = DEFAULT_OWNER) {
    if (owners.delete(owner) && owners.size === 0) {
        utils.unblockBodyScroll({ variableName: $dt('scrollbar.width').name });
    }
}
