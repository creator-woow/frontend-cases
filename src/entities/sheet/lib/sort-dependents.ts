import { Dependencies } from './create-dependencies';

const countIncomingLinks = (
  changedKeys: number[],
  { forEachDependent }: Dependencies,
) => {
  const linksCounts = new Map(changedKeys.map((key) => [key, 0]));

  linksCounts.forEach((_, key) =>
    forEachDependent(key, (dependent) =>
      linksCounts.set(dependent, (linksCounts.get(dependent) ?? 0) + 1),
    ),
  );

  return linksCounts;
};

export const sortDependents = (
  changedKeys: number[],
  dependencies: Dependencies,
) => {
  const linksCounts = countIncomingLinks(changedKeys, dependencies);
  const order = [...linksCounts.keys()].filter(
    (key) => linksCounts.get(key) === 0,
  );

  for (let index = 0; index < order.length; index += 1)
    dependencies.forEachDependent(order[index], (dependent) => {
      const linksCount = (linksCounts.get(dependent) ?? 0) - 1;

      linksCounts.set(dependent, linksCount);

      if (linksCount === 0) order.push(dependent);
    });

  return {
    order,
    loopKeys: [...linksCounts.keys()].filter(
      (key) => (linksCounts.get(key) ?? 0) > 0,
    ),
  };
};
