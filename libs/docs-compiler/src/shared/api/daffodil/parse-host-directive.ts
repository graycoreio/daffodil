const REGEX = /(directive: (?<directive>\w+))|(inputs: (?<inputs>\[[^\]]*\]))|(outputs: (?<outputs>\[[^\]]*\]))|((?<type>^\w+$))/g;

type Groups = Partial<{
  directive: string;
  type: string;
  inputs: string;
  outputs: string;
}>;

/**
 * Splits the source text of a host directive into its parts.
 * A host directive that is only a class name has that name as its `type`.
 */
export const daffDocsApiParseHostDirective = (hostDirective: string): Groups =>
  [...hostDirective.matchAll(REGEX)].reduce((groups, match) => {
    // eslint-disable-next-line guard-for-in
    for (const k in match.groups) {
      const key = <keyof Groups>k;
      groups[key] = match.groups[k] ?? groups[key];
    }
    return groups;
  }, <Groups>{});
