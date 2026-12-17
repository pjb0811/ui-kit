import { Button } from './button';
import { Node } from './node';
import { type Props, Skeleton as SkeletonImpl } from './skeleton';

type SkeletonComponent = typeof SkeletonImpl & {
  Button: typeof Button;
  Node: typeof Node;
};

const Skeleton = SkeletonImpl as SkeletonComponent;

Skeleton.Button = Button;
Skeleton.Node = Node;

export { Button, Node };
export { Skeleton };
export type { Props };
