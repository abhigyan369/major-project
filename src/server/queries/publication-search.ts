import type { Prisma } from "@prisma/client";

export function publicationSearchWhere(search?: string): Prisma.PublicationWhereInput {
  const query = search?.trim();
  if (!query) return {};

  return {
    OR: [
      { title: { contains: query, mode: "insensitive" } },
      { doi: { contains: query, mode: "insensitive" } },
      { venueName: { contains: query, mode: "insensitive" } },
      { journal: { name: { contains: query, mode: "insensitive" } } },
      { createdBy: { name: { contains: query, mode: "insensitive" } } },
      { createdBy: { email: { contains: query, mode: "insensitive" } } },
      { authors: { some: { authorName: { contains: query, mode: "insensitive" } } } },
    ],
  };
}
