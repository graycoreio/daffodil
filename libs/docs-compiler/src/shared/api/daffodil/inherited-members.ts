import type { ApiDoc } from './config';

/**
 * The member that each inherited member was copied from.
 */
const origins = new WeakMap<ApiDoc, ApiDoc>();

/**
 * Copies a member for a doc that inherits it.
 * What the doc sets on it, such as its type and anchor, does not change the doc that it comes from or the other docs that inherit it.
 */
export const inheritMember = (member: ApiDoc): ApiDoc => {
  const copy: ApiDoc = {
    ...member,
    ...member.parameterDocs && { parameterDocs: member.parameterDocs.map((param: ApiDoc) => ({ ...param })) },
  };
  origins.set(copy, member);
  return copy;
};

/**
 * Adds to the inherited members of a doc what was read from the comments of the members they were copied from since,
 * such as their descriptions.
 */
export const completeInheritedMembers = (doc: ApiDoc): void => {
  doc.members?.forEach((member: ApiDoc) => {
    for (let origin = origins.get(member); origin; origin = origins.get(origin)) {
      // the tags are parsed again for the member, but only the ones of the origin hold what was extracted from them.
      // The members of a class that is not exported have none
      Object.assign(member, { ...origin, ...member, tags: origin.tags ?? member.tags });
    }
  });
};
