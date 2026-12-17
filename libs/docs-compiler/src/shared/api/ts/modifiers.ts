import type {
  TS,
  TsModule,
} from './typescript';

/**
 * Returns the modifier keywords of a node, without its decorators, or `undefined` if it has none.
 * TypeScript 4.8 moved decorators into the modifiers, older versions keep them apart.
 */
export const getModifiers = (ts: TsModule, node: TS.Node): ReadonlyArray<TS.Modifier> | undefined => {
  const modifiers = typeof ts.getModifiers === 'function'
    ? ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined
    : (<{ modifiers?: ReadonlyArray<TS.Modifier> }>node).modifiers;
  return modifiers && modifiers.length > 0 ? modifiers : undefined;
};
