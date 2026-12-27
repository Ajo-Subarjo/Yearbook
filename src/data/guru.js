import guruEntries from "../../output/Guru/data.json";

const guruImages = import.meta.glob("../../output/Guru/images/*.{webp,png,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const guruImageUrls = Object.fromEntries(
  Object.entries(guruImages).map(([path, url]) => [path.split("/").at(-1), url]),
);

export const gurus = guruEntries.map((entry, index) => ({
  id: entry.id ?? index,
  heading: entry.heading ?? "",
  names: Array.isArray(entry.names) ? entry.names : [],
  text: entry.text ?? "",
  imageUrl: guruImageUrls[entry.image?.split("/").at(-1)],
}));