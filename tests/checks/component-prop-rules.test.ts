import { expect, test } from 'vitest';
import { componentPropProblems } from '#source/checks/component-prop-rules';

test('a component takes props that name the choice instead of a class', () => {
  const button = [
    '---',
    'type Props = {',
    '  class?: string;',
    '  label: string;',
    '};',
    '---',
    '<a class="button">{Astro.props.label}</a>',
    '',
  ].join('\n');
  expect(componentPropProblems('Button.astro', button)).toEqual([
    'Button.astro accepts a class prop, take a prop that names the choice instead',
  ]);
  const page = [
    '---',
    'import Button from "#components/Button.astro";',
    '---',
    '<div class="hero">',
    '  <Button class="wide" label="Buy" />',
    '  <Button',
    '    class:list={["wide"]}',
    '    label="Buy"',
    '  />',
    '  <Button isWide label="Buy" />',
    '  <Image alt="" class="photo" src={photo} />',
    '</div>',
    '',
  ].join('\n');
  expect(componentPropProblems('Hero.astro', page)).toEqual([
    'Hero.astro passes a class to Button, give it a prop instead',
    'Hero.astro passes a class to Button, give it a prop instead',
  ]);
  expect(componentPropProblems('button.ts', button)).toEqual([]);
});

test('a dynamic HTML tag chosen between two elements takes a class like any element', () => {
  const text = [
    '---',
    "const Element = href == null ? 'button' : 'a';",
    '---',
    '<Element class:list={["button"]}>x</Element>',
  ].join('\n');
  expect(componentPropProblems('src/components/Button.astro', text)).toEqual([]);
});

test('tags picked by a tags function take a class like any HTML element', () => {
  const text = [
    '---',
    'const {',
    '  block: DetailsTag,',
    '  card: CardTag,',
    '} = paperCardTags(element);',
    '---',
    '<CardTag class:list={["card"]}><DetailsTag class="details" /></CardTag>',
    '<Panel class="panel" />',
  ].join('\n');
  expect(componentPropProblems('src/components/Card.astro', text)).toEqual([
    'src/components/Card.astro passes a class to Panel, give it a prop instead',
  ]);
});
