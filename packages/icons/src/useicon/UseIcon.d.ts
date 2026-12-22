import type { UseComponentReturn } from '@openvue/core/usecomponent';

export declare const baseIconProps: Record<string, any>;

export interface UseIconReturn extends UseComponentReturn {
    pti(): Record<string, any>;
}

export declare function useIcon(options: { name: string; props: Record<string, any> }): UseIconReturn;
