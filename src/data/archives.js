const classDataModules = import.meta.glob("../../output/Kelas */data.json", {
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

function resolvePhotoUrl(className, order) {
  const basePath = `../../output/${className}/images/${order}.`;
  for (const extension of ["webp", "png", "jpg", "jpeg"]) {
    const url = photoUrls[`${basePath}${extension}`];
    if (url) return url;
  }
}

function buildArchives() {
  const result = {};

  for (const [path, data] of Object.entries(classDataModules)) {
    const className = path.match(/\/(Kelas 12\.\d+)\/data\.json$/)?.[1];
    if (!className || !data || typeof data !== "object") continue;

    const classArchive = {};
    for (const [pageKey, people] of Object.entries(data)) {
      const pageMatch = pageKey.match(/^page(\d+)$/);
      if (!pageMatch || !Array.isArray(people) || people.length === 0) continue;

      classArchive[pageMatch[1]] = people.map((person) => ({
        id: String(person.order),
        name: person.name,
        location: person.location,
        instagram: person.instagram,
        quote: person.quote,
        photoUrl: resolvePhotoUrl(className, person.order),
      }));
    }

    result[className] = classArchive;
  }

  return result;
}

export const archives = buildArchives();

export const classNames = Object.keys(archives).sort(
  (first, second) => getClassNumber(first) - getClassNumber(second),
);

export const classEntries = classNames.map((className) => {
  const archive = archives[className] ?? {};
  const pageNumbers = getPageNumbers(archive);
  return {
    className,
    classNumber: getClassNumber(className),
    archive,
    pageNumbers,
  };
});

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
  const basePath = import.meta.env.BASE_URL;
  const pathname = window.location.pathname;
  const routePath = pathname.startsWith(basePath)
    ? `/${pathname.slice(basePath.length)}`
    : pathname;
  const requestedPage = Number(routePath.match(/^\/yearbook\/(\d+)\/?$/)?.[1]);
  if (requestedPage >= 1 && requestedPage <= pageNumbers.length) {
    return requestedPage - 1;
  }

  return Math.max(0, pageNumbers.indexOf(requestedPage));
}
