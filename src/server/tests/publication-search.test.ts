import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import db from "@/lib/db";
import { publicationSearchWhere } from "@/server/queries/publication-search";
import { getAdminPublications, getRecentPublications } from "@/server/services/publication.service";

after(async () => {
  await db.$disconnect();
});

test("publication search fields, ownership, and combined filters", async (t) => {
  const token = randomUUID();
  const ids = {
    campus: `${token}-campus`,
    department: `${token}-department`,
    owner: `${token}-owner`,
    other: `${token}-other`,
    journal: `${token}-journal`,
    match: `${token}-match`,
    otherMatch: `${token}-other-match`,
    unrelated: `${token}-unrelated`,
    oldMatch: `${token}-old-match`,
    coauthorMatch: `${token}-coauthor-match`,
  };
  const publicationIds = [ids.match, ids.otherMatch, ids.unrelated, ids.oldMatch, ids.coauthorMatch];
  const keyword = `Needle ${token}`;
  const date = new Date("2026-06-15T12:00:00Z");
  const oldDate = new Date("2025-06-15T12:00:00Z");
  const basePublication = {
    departmentId: ids.department,
    createdById: ids.owner,
    status: "PUBLISHED" as const,
    publicationDate: date,
    submissionDate: date,
    createdAt: date,
  };

  // All fixtures are isolated by ID and removed after the assertions.
  await db.$transaction([
    db.campus.create({ data: { id: ids.campus, code: token, name: `Campus ${token}` } }),
    db.department.create({
      data: { id: ids.department, code: token, name: `Department ${token}`, campusId: ids.campus },
    }),
    db.user.createMany({
      data: [
        { id: ids.owner, name: `Creator ${token}`, email: `owner-${token}@example.test` },
        { id: ids.other, name: `Other ${token}`, email: `other-${token}@example.test` },
      ],
    }),
    db.journal.create({ data: { id: ids.journal, name: `Journal ${token}` } }),
    db.publication.createMany({
      data: [
        {
          ...basePublication,
          id: ids.match,
          title: `${keyword} A&B + #`,
          doi: `10.9999/${token}/doi`,
          venueName: `Venue ${token}`,
          journalId: ids.journal,
          createdAt: new Date("2026-06-14T12:00:00Z"),
        },
        { ...basePublication, id: ids.otherMatch, title: keyword, createdById: ids.other },
        { ...basePublication, id: ids.unrelated, title: `Unrelated ${token}`, status: "DRAFT" },
        {
          ...basePublication,
          id: ids.oldMatch,
          title: keyword,
          publicationDate: oldDate,
          submissionDate: oldDate,
          createdAt: oldDate,
        },
        { ...basePublication, id: ids.coauthorMatch, title: keyword, createdById: ids.other },
      ],
    }),
    db.publicationAuthor.createMany({
      data: [
        { publicationId: ids.match, authorName: `External Author ${token}` },
        { publicationId: ids.coauthorMatch, authorName: "Linked Faculty", userId: ids.owner },
      ],
    }),
  ]);

  function assertIds(records: { id: string }[], expectedIds: string[]) {
    assert.deepEqual(records.map((record) => record.id).sort(), [...expectedIds].sort());
  }

  try {
    const fields = [
      { name: "title", search: `${keyword} A&B + #`, expected: [ids.match] },
      { name: "DOI", search: `10.9999/${token}/doi`, expected: [ids.match] },
      { name: "venue", search: `Venue ${token}`, expected: [ids.match] },
      { name: "journal", search: `Journal ${token}`, expected: [ids.match] },
      { name: "external author", search: `External Author ${token}`, expected: [ids.match] },
      { name: "submitter name", search: `Creator ${token}`, expected: [ids.match, ids.unrelated, ids.oldMatch] },
      { name: "submitter email", search: `owner-${token}@example.test`, expected: [ids.match, ids.unrelated, ids.oldMatch] },
    ];

    for (const { name, search, expected } of fields) {
      await t.test(`matches ${name}, ignoring case and surrounding whitespace`, async () => {
        const result = await getAdminPublications({ search: `  ${search.toUpperCase()}  ` });
        assertIds(result.data, expected);
        assert.equal(result.totalCount, expected.length);
      });
    }

    await t.test("keyword and faculty filters both apply, including linked coauthors", async () => {
      const result = await getAdminPublications({ search: keyword, facultyId: ids.owner });
      assertIds(result.data, [ids.match, ids.oldMatch, ids.coauthorMatch]);
      assert.equal(result.totalCount, 3);
    });

    await t.test("year filtering retains the keyword constraint", async () => {
      const result = await getAdminPublications({ search: keyword, year: "2026" });
      assertIds(result.data, [ids.match, ids.otherMatch, ids.coauthorMatch]);
    });

    await t.test("keyword, faculty, and year filters all apply together", async () => {
      const result = await getAdminPublications({ search: keyword, facultyId: ids.owner, year: "2026" });
      assertIds(result.data, [ids.match, ids.coauthorMatch]);
      assert.equal(result.totalCount, 2);
    });

    await t.test("other active filters remain in force", async () => {
      const result = await getAdminPublications({ search: keyword, status: "DRAFT" });
      assertIds(result.data, []);
      assert.equal(result.totalCount, 0);
    });

    await t.test("faculty search remains restricted to the publication owner", async () => {
      const result = await db.publication.findMany({
        where: { createdById: ids.owner, ...publicationSearchWhere(keyword) },
      });
      assertIds(result, [ids.match, ids.oldMatch]);
    });

    await t.test("blank search retains ownership without excluding records with null fields", async () => {
      const result = await db.publication.findMany({
        where: { createdById: ids.owner, ...publicationSearchWhere("   ") },
      });
      assertIds(result, [ids.match, ids.unrelated, ids.oldMatch]);
    });

    await t.test("pagination and counts use the same combined filters", async () => {
      const result = await getAdminPublications({ search: keyword, facultyId: ids.owner, year: "2026", limit: 1, page: 2 });
      assert.equal(result.data.length, 1);
      assert.ok([ids.match, ids.coauthorMatch].includes(result.data[0].id));
      assert.equal(result.totalCount, 2);
      assert.equal(result.totalPages, 2);
    });

    await t.test("repository search runs before the result limit", async () => {
      const result = await getRecentPublications(1, `10.9999/${token}/doi`);
      assertIds(result, [ids.match]);
    });

    await t.test("an unmatched search returns an empty page", async () => {
      const result = await getAdminPublications({ search: `Missing ${token}` });
      assertIds(result.data, []);
      assert.equal(result.totalCount, 0);
      assert.equal(result.totalPages, 1);
    });
  } finally {
    await db.$transaction([
      db.publication.deleteMany({ where: { id: { in: publicationIds } } }),
      db.user.deleteMany({ where: { id: { in: [ids.owner, ids.other] } } }),
      db.journal.delete({ where: { id: ids.journal } }),
      db.department.delete({ where: { id: ids.department } }),
      db.campus.delete({ where: { id: ids.campus } }),
    ]);
  }
});
