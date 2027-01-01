import { hasFocusMovedAway } from '@openvue/core/utils';

describe('hasFocusMovedAway', () => {
    let parent;
    let el;
    let overlay;
    let other;

    const addInput = (container) => container.appendChild(document.createElement('input'));

    beforeEach(() => {
        parent = document.body.appendChild(document.createElement('div'));
        parent.tabIndex = -1;
        el = parent.appendChild(document.createElement('div'));
        overlay = document.body.appendChild(document.createElement('div'));
        other = addInput(document.body);
    });

    afterEach(() => {
        [parent, overlay, other].forEach((element) => element.remove());
    });

    it('should be true when focus is on an unrelated element', () => {
        other.focus();

        expect(hasFocusMovedAway(el, overlay)).toBe(true);
        expect(hasFocusMovedAway(el)).toBe(true);
    });

    it('should be false when focus is on the body', () => {
        expect(document.activeElement).toBe(document.body);
        expect(hasFocusMovedAway(el, overlay)).toBe(false);
    });

    it('should be false when focus is inside the component', () => {
        addInput(el).focus();

        expect(hasFocusMovedAway(el, overlay)).toBe(false);
    });

    it('should be false when focus is inside the overlay', () => {
        addInput(overlay).focus();

        expect(hasFocusMovedAway(el, overlay)).toBe(false);
        expect(hasFocusMovedAway(el, null)).toBe(true);
    });

    it('should be false when focus is on a parent of the component', () => {
        parent.focus();

        expect(document.activeElement).toBe(parent);
        expect(hasFocusMovedAway(el, overlay)).toBe(false);
    });

    it('should be false when focus is on a parent of the overlay', () => {
        const target = document.body.appendChild(document.createElement('div'));

        target.tabIndex = -1;
        target.appendChild(overlay);
        target.focus();

        expect(document.activeElement).toBe(target);
        expect(hasFocusMovedAway(el, overlay)).toBe(false);
        target.remove();
    });

    describe('in a shadow DOM', () => {
        let root;

        beforeEach(() => {
            root = parent.attachShadow({ mode: 'open' });
            root.appendChild(el);
        });

        it('should be false when focus is inside the component', () => {
            addInput(el).focus();

            expect(document.activeElement).toBe(parent);
            expect(hasFocusMovedAway(el, overlay)).toBe(false);
        });

        it('should be false when focus is inside an overlay outside the shadow DOM', () => {
            addInput(overlay).focus();

            expect(hasFocusMovedAway(el, overlay)).toBe(false);
        });

        it('should be true when focus is on an unrelated element inside or outside the shadow DOM', () => {
            addInput(root).focus();
            expect(hasFocusMovedAway(el, overlay)).toBe(true);

            other.focus();
            expect(hasFocusMovedAway(el, overlay)).toBe(true);
        });
    });
});
