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

function resolvePhotoPath(className, order) {
  const basePath = `output/${className}/images/${order}.`;
  for (const extension of ["webp", "png", "jpg", "jpeg"]) {
    const candidate = `${basePath}${extension}`;
    if (photoUrls[`../../${candidate}`]) {
      return candidate;
    }
  }
  return `${basePath}webp`;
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

      const pageNumber = pageMatch[1];
      classArchive[pageNumber] = people.map((person) => ({
        ...person,
        id: String(person.order),
        page: Number(pageNumber),
        class: className,
        photo: resolvePhotoPath(className, person.order),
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
