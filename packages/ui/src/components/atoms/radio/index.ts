import { RadioGroup as Group } from './group';
import { type Props, Radio as RadioImpl } from './radio';

type RadioComponent = typeof RadioImpl & { Group: typeof Group };

const Radio = RadioImpl as RadioComponent;

Radio.Group = Group;

export { Radio };
export type { Props };
