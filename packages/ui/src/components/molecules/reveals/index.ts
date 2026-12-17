import { Item } from './item';
import {
  CASCADE,
  DELAY,
  DURATION,
  type Props,
  Reveals as RevealsImpl,
} from './reveals';

type RevealsComponent = typeof RevealsImpl & { Item: typeof Item };

const Reveals = RevealsImpl as RevealsComponent;

Reveals.Item = Item;

export { Reveals };
export { Item, DURATION, DELAY, CASCADE };
export type { ItemProps } from './item';
export type { Props as RevealsProps };
