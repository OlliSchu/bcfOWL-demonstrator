import assert from "node:assert/strict";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { Store } from "oxigraph";

// Each competency question is a SPARQL query in queries/<dataset>/ with the
// expected result next to it. A SELECT result is a list of rows. A CONSTRUCT
// result is a sorted list of triples. Set CQ_UPDATE=1 to write the current
// results as the new expectation. Then read the diff before you commit it.

const ROOT = path.resolve(import.meta.dirname, "..");
const QUERY_DIR = path.join(ROOT, "queries");
const DATA_DIR = path.join(ROOT, "data");
const XSD_STRING = "http://www.w3.org/2001/XMLSchema#string";

/** A readable form of a term. Triple terms and literals keep their type. */
function termText(term) {
  switch (term.termType) {
    case "NamedNode":
      return term.value;
    case "Literal":
      if (term.language) return `${term.value}@${term.language}`;
      return term.datatype.value === XSD_STRING
        ? term.value
        : `${term.value}^^${term.datatype.value}`;
    case "Quad":
      return `<<( ${ntriples(term.subject)} ${ntriples(term.predicate)} ${ntriples(term.object)} )>>`;
    case "BlankNode":
      return "_:blank";
    default:
      return term.value;
  }
}

function ntriples(term) {
  if (term.termType === "NamedNode") return `<${term.value}>`;
  if (term.termType === "Literal") {
    const suffix = term.language
      ? `@${term.language}`
      : `^^<${term.datatype.value}>`;
    return `${JSON.stringify(term.value)}${suffix}`;
  }
  return termText(term);
}

function resultOf(store, query) {
  const result = store.query(query);
  if (/\bCONSTRUCT\b/i.test(query.replace(/#.*$/gm, ""))) {
    return result
      .map(
        (quad) =>
          `${ntriples(quad.subject)} ${ntriples(quad.predicate)} ${ntriples(quad.object)} .`,
      )
      .sort();
  }
  return result.map((binding) =>
    Object.fromEntries(
      [...binding]
        .map(([variable, term]) => [variable, termText(term)])
        .sort(([left], [right]) => left.localeCompare(right)),
    ),
  );
}

test("competency questions CQ-BA0 to CQ-BB6", async (t) => {
  const datasets = (await readdir(QUERY_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.ok(datasets.length > 0, "No query folders found");

  for (const dataset of datasets) {
    const store = new Store();
    store.load(await readFile(path.join(DATA_DIR, `${dataset}.ttl`), "utf8"), {
      format: "text/turtle",
    });
    const queryFiles = (await readdir(path.join(QUERY_DIR, dataset)))
      .filter((name) => name.endsWith(".sparql"))
      .sort();

    for (const queryFile of queryFiles) {
      await t.test(`${dataset}/${queryFile}`, async () => {
        const query = await readFile(
          path.join(QUERY_DIR, dataset, queryFile),
          "utf8",
        );
        const actual = resultOf(store, query);

        const expectedPath = path.join(
          QUERY_DIR,
          dataset,
          queryFile.replace(/\.sparql$/, ".expected.json"),
        );
        if (process.env.CQ_UPDATE === "1") {
          await writeFile(expectedPath, `${JSON.stringify(actual, null, 2)}\n`);
        }
        const expected = JSON.parse(await readFile(expectedPath, "utf8"));
        // Some queries have no ORDER BY, so the comparison ignores the order.
        const key = (item) => JSON.stringify(item);
        assert.deepEqual(actual.map(key).sort(), expected.map(key).sort());
      });
    }
  }
});
