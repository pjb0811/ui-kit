import { Checkbox as CheckboxImpl, type Props } from './checkbox';
import { Group } from './group';

type CheckboxComponent = typeof CheckboxImpl & { Group: typeof Group };

const Checkbox = CheckboxImpl as CheckboxComponent;

Checkbox.Group = Group;

export { Checkbox };
export type { Props };
