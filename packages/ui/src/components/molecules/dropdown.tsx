'use client';

import {
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
  isValidElement,
} from 'react';

import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { ChevronRight } from 'lucide-react';

import { useConfig } from '@repo/ui/providers';
import { cn } from '@repo/ui/utils';

import { OVERLAY_LAYER } from '../../lib/z-layers';
import Button from '../atoms/button';

export interface Item {
  key: React.Key;
  label: ReactNode;
  disabled?: boolean;
  /** Opens as a submenu. An item with children is not reported to `onClick`. */
  children?: Item[];
}

export interface ClickInfo {
  key: React.Key;
  /** Keys from the top-level item down to the clicked one. */
  keyPath: React.Key[];
  item: Item;
  domEvent: SyntheticEvent;
}

export interface MenuOptions {
  items?: Item[];
  onClick?: (info: ClickInfo) => void;
}

export interface Props {
  /**
   * The trigger. An element is rendered as the trigger itself and must accept
   * a ref; anything else, such as a string, is wrapped in a `Button`.
   */
  children: ReactNode;
  menu?: MenuOptions;
  trigger?: 'hover' | 'click';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  classNames?: {
    popup?: string;
    item?: string;
  };
}

const POPUP_CLASS_NAME = `max-h-[var(--available-height)]
max-w-[var(--available-width)] min-w-40 overflow-auto rounded-md border
border-border bg-popover p-1 text-popover-foreground shadow-md outline-none`;

const ITEM_CLASS_NAME = `flex cursor-default items-center gap-2 rounded-sm
px-3 py-2 text-sm break-words outline-none data-disabled:opacity-50
data-highlighted:bg-accent data-highlighted:text-accent-foreground
data-popup-open:bg-accent`;

const Dropdown = ({
  children,
  menu,
  trigger = 'hover',
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  classNames,
}: Props) => {
  const { getContainer, direction } = useConfig();

  const triggerElement: ReactElement = isValidElement(children) ? (
    children
  ) : (
    <Button>{children}</Button>
  );
  const isNativeButton =
    typeof triggerElement.type !== 'string' || triggerElement.type === 'button';

  const renderPopup = (
    items: Item[],
    parentPath: React.Key[],
    isSubmenu: boolean,
  ) => (
    <BaseMenu.Portal container={getContainer()}>
      <BaseMenu.Positioner
        side={isSubmenu ? 'inline-end' : 'bottom'}
        align="start"
        sideOffset={4}
        className={OVERLAY_LAYER}
      >
        <BaseMenu.Popup
          data-slot="dropdown-popup"
          className={cn(
            POPUP_CLASS_NAME,
            classNames?.popup,
            //
          )}
        >
          {items.map(item => renderItem(item, parentPath))}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );

  const renderItem = (item: Item, parentPath: React.Key[]) => {
    const keyPath: React.Key[] = [...parentPath, item.key];
    const itemClassName = cn(
      ITEM_CLASS_NAME,
      classNames?.item,
      //
    );

    if (item.children?.length) {
      return (
        <BaseMenu.SubmenuRoot key={item.key}>
          <BaseMenu.SubmenuTrigger
            disabled={item.disabled}
            className={itemClassName}
          >
            <span className="flex-1">{item.label}</span>
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          </BaseMenu.SubmenuTrigger>
          {renderPopup(item.children, keyPath, true)}
        </BaseMenu.SubmenuRoot>
      );
    }

    return (
      <BaseMenu.Item
        key={item.key}
        disabled={item.disabled}
        className={itemClassName}
        onClick={domEvent => {
          menu?.onClick?.({ key: item.key, keyPath, item, domEvent });
        }}
      >
        {item.label}
      </BaseMenu.Item>
    );
  };

  return (
    <DirectionProvider direction={direction}>
      <BaseMenu.Root
        // A dropdown leaves the page scrollable and clickable while open.
        modal={false}
        open={open}
        defaultOpen={defaultOpen}
        disabled={disabled}
        onOpenChange={next => onOpenChange?.(next)}
      >
        {/* Deliberately no `data-slot` here: Base UI merges the trigger's own
            props over the rendered element's, so a `data-slot` set here
            replaces the child's (a `Button` would lose `data-slot="button"`). */}
        <BaseMenu.Trigger
          render={triggerElement}
          nativeButton={isNativeButton}
          openOnHover={trigger === 'hover'}
        />
        {renderPopup(menu?.items ?? [], [], false)}
      </BaseMenu.Root>
    </DirectionProvider>
  );
};

export default Dropdown;
