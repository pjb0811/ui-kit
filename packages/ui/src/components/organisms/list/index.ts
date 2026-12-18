import { Item } from './item';
import { List as ListImpl } from './list';

type ListComponent = typeof ListImpl & { Item: typeof Item };

const List = ListImpl as ListComponent;

List.Item = Item;

export { List };
export type { Props as ListProps } from './list';
