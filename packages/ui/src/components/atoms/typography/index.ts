import { Link } from './link';
import { Paragraph } from './paragraph';
import { Text } from './text';
import { Title } from './title';
import { type Props, Typography as TypographyImpl } from './typography';

type TypographyComponent = typeof TypographyImpl & {
  Link: typeof Link;
  Paragraph: typeof Paragraph;
  Text: typeof Text;
  Title: typeof Title;
};

const Typography = TypographyImpl as TypographyComponent;

Typography.Link = Link;
Typography.Paragraph = Paragraph;
Typography.Text = Text;
Typography.Title = Title;

export { Link, Paragraph, Text, Title };
export { Typography };
export type { Props };
