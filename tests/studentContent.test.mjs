import test from "node:test";
import assert from "node:assert/strict";
import { businessCoursesForStudent, courseCategories, zoomLink, libraryItems } from "../src/services/studentContent.js";

test("the business section requires an assigned business course with visible modules", () => {
  const modules = [{ id: "module", lessons: [] }];
  const courses = [
    { id: "scholarships", category: "Mentorías para becas", modules },
    { id: "business", category: "Habilidades empresariales", modules },
    { id: "entrepreneurship", category: "Mentoría de emprendimiento", modules },
    { id: "excluded", category: "Emprendimiento", modules: [] },
    { id: "live", category: "Emprendimiento", modules, accessType: "live" },
  ];
  assert.deepEqual(businessCoursesForStudent(courses).map((course) => course.id), ["business", "entrepreneurship"]);
  assert.deepEqual(courseCategories([]), ["Habilidades empresariales", "Mentorías para becas"]);
});
test("only HTTPS Zoom destinations are accepted", () => {
  assert.equal(
    zoomLink("https://company.zoom.us/j/123"),
    "https://company.zoom.us/j/123",
  );
  for (const url of [
    "javascript:alert(1)",
    "https://zoom.us.evil.com",
    "https://zoom.us@evil.com",
    "http://zoom.us/j/123",
  ])
    assert.equal(zoomLink(url), null);
});
test("library exposes actual published materials, content types, and ready videos", () => {
  const course = {
    id: "c",
    title: "Workshop",
    contentType: "workshop",
    modules: [
      {
        lessons: [{ title: "Lesson", resources: [{ id: "r", title: "PDF" }] }],
      },
    ],
  };
  const items = libraryItems(
    [course],
    [
      { id: "v", status: "ready" },
      { id: "pending", status: "pending" },
    ],
  );
  assert.deepEqual(
    items.map((item) => item.type),
    ["Talleres", "Grabaciones", "Recursos"],
  );
  assert.equal(items[2].courseTitle, "Workshop");
  assert.equal(items[2].resource.id, "r");
  assert.deepEqual(libraryItems([], []), []);
});

test("custom content types retain their label and remain distinct from recording filters", () => {
  const items = libraryItems([{ id: "a", title: "Diplomado", contentType: "Diplomado", modules: [] }, { id: "b", title: "Otro", contentType: "diplomado", modules: [] }, { id: "c", title: "Tipo especial", contentType: "Grabaciones", modules: [] }], [{ id: "v", status: "ready" }]);
  assert.equal(items[0].type, "Diplomado");
  assert.equal(items[0].label, "Diplomado");
  assert.equal(items[0].filterKey, items[1].filterKey);
  assert.equal(items[2].filterKey, "custom:grabaciones");
  assert.equal(items[3].type, "Grabaciones");
  assert.equal(items[3].filterKey, undefined);
});
