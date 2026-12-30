import { type ComponentSize } from '../providers/config/types';

/**
 * Heights shared by every single-line control: 24, 32 and 40px, borders
 * included. Controls and buttons in one row line up only while they all take
 * their height from here (#673).
 */
export const CONTROL_HEIGHT: Record<ComponentSize, string> = {
  small: 'h-6',
  middle: 'h-8',
  large: 'h-10',
};

/** The same scale for controls that grow with their content. */
export const CONTROL_MIN_HEIGHT: Record<ComponentSize, string> = {
  small: 'min-h-6',
  middle: 'min-h-8',
  large: 'min-h-10',
};

/** The same scale for square controls, such as icon buttons. */
export const CONTROL_SQUARE: Record<ComponentSize, string> = {
  small: 'size-6',
  middle: 'size-8',
  large: 'size-10',
};

/** Padding and font size of controls that open a popup. */
export const TRIGGER_TEXT: Record<ComponentSize, string> = {
  // Button sets its own padding for a trigger with an icon.
  small: 'px-2 text-sm has-[>svg]:px-2',
  middle: 'px-3 text-sm',
  large: 'px-3 text-base',
};

/**
 * Padding and font size of controls that take typed text. The font stays at
 * 16px on narrow screens, because iOS Safari zooms in on smaller inputs.
 */
export const INPUT_TEXT: Record<ComponentSize, string> = {
  small: 'px-2 py-0 text-base md:text-sm',
  middle: 'px-3 py-1 text-base md:text-sm',
  large: 'px-3 py-1 text-base',
};
