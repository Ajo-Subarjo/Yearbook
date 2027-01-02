const classDataModules = import.meta.glob("../../output/Kelas */data.json");

export const classNames = Object.keys(classDataModules)
  .map((path) => path.match(/\/(Kelas 12\.\d+)\/data\.json$/)?.[1])
  .filter(Boolean)
  .sort(
    (first, second) =>
      Number(first.match(/12\.(\d+)$/)?.[1]) -
      Number(second.match(/12\.(\d+)$/)?.[1]),
  );
