const recordModules = import.meta.glob("../../output/Kelas */data/*.json", {
  eager: true,
  import: "default",
});

const photoUrls = import.meta.glob("../../output/Kelas */images/*.{webp,png,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});
const coverUrls = import.meta.glob("../../output/Kelas */cover/*.{webp,png,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function getClassNumber(className) {
  return Number(className.match(/12\.(\d+)$/)?.[1] ?? "1");
}

function buildArchives() {
  const result = {};

  for (const [path, person] of Object.entries(recordModules)) {
    const className = path.match(/\/(Kelas 12\.\d+)\/data\/\d+\.json$/)?.[1];
    if (!className) continue;

    result[className] ??= {};
    const page = String(person.page);
    result[className][page] ??= [];
    result[className][page].push(person);
  }

  for (const archive of Object.values(result)) {
    for (const people of Object.values(archive)) {
      people.sort((first, second) => Number(first.id) - Number(second.id));
    }
  }

  return result;
}

export const archives = buildArchives();

export const classNames = Object.keys(archives).sort(
  (first, second) => getClassNumber(first) - getClassNumber(second),
);

export function getPhotoUrl(photoPath) {
  return photoUrls[`../../${photoPath}`];
}

export function getCoverUrl(className, pageNumber) {
  const coverPath = `../../output/${className}/cover/${pageNumber}.`;
  for (const extension of ["webp", "png", "jpg", "jpeg"]) {
    const url = coverUrls[`${coverPath}${extension}`];
    if (url) return url;
  }
}

export function getPageNumbers(archive) {
  return Object.keys(archive)
    .map(Number)
    .sort((first, second) => first - second);
}

export function getStartingPage(pageNumbers) {
  const requestedPage = Number(window.location.pathname.match(/^\/yearbook\/(\d+)\/?$/)?.[1]);
  if (requestedPage >= 1 && requestedPage <= pageNumbers.length) {
    return requestedPage - 1;
  }

  return Math.max(0, pageNumbers.indexOf(requestedPage));
}
