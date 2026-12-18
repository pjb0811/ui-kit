import { BackTop } from './back-top';
import { FloatButton as FloatButtonImpl, type Props } from './float-button';

type FloatButtonComponent = typeof FloatButtonImpl & {
  BackTop: typeof BackTop;
};

const FloatButton = FloatButtonImpl as FloatButtonComponent;

FloatButton.BackTop = BackTop;

export { FloatButton };
export type { Props };
