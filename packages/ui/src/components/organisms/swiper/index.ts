import { Slide } from './slide';
import { Swiper as SwiperImpl, initialOptions } from './swiper';

type SwiperComponent = typeof SwiperImpl & { Slide: typeof Slide };

const Swiper = SwiperImpl as SwiperComponent;

Swiper.Slide = Slide;

export { Swiper };
export { initialOptions };
export type { Props as SwiperProps } from './swiper';
