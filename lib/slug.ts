import slugify from "slugify";

export const buildNominationSlug = (id: string, colleagueName: string) => {
  const safe = slugify(colleagueName, { lower: true, strict: true });
  return `${id}-${safe}`;
};

export const parseNominationIdFromSlug = (slug: string) =>
  slug.split("-")[0];
