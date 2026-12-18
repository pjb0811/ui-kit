import { Panel, type Props as SplitterPanelProps } from './panel';
import {
  type HandleProps,
  type Props,
  Splitter as SplitterImpl,
} from './splitter';

type SplitterComponent = typeof SplitterImpl & { Panel: typeof Panel };

const Splitter = SplitterImpl as SplitterComponent;

Splitter.Panel = Panel;

export { Splitter };
export type { HandleProps, Props, SplitterPanelProps };
