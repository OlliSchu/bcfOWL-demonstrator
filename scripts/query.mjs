import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Store } from "oxigraph";

const ROOT = path.resolve(import.meta.dirname, "..");
const XSD_STRING = "http://www.w3.org/2001/XMLSchema#string";
const RDF_TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type";

const [queryPath, outputPath, extra] = process.argv.slice(2);
if (!queryPath || extra) {
  console.error("Usage: npm run query -- <query.sparql> [result-file]");
  process.exit(1);
}

// A query in queries/<dataset>/ runs on data/<dataset>.ttl.
const dataset = path.basename(path.dirname(path.resolve(queryPath)));
const data = readFileSync(path.join(ROOT, "data", `${dataset}.ttl`), "utf8");
const query = readFileSync(queryPath, "utf8");
const store = new Store();
store.load(data, { format: "text/turtle" });

// The output uses the prefixes of the dataset and of the query.
const prefixes = new Map();
for (const [, name, iri] of `${data}\n${query}`.matchAll(
  /^\s*(?:@prefix|PREFIX)\s+([\w-]*):\s*<([^>]*)>/gim,
)) {
  prefixes.set(name, iri);
}

const usedPrefixes = new Set();

function shorten(iri) {
  for (const [name, namespace] of prefixes) {
    const local = iri.slice(namespace.length);
    if (iri.startsWith(namespace) && /^[\w-]+$/.test(local)) {
      usedPrefixes.add(name);
      return `${name}:${local}`;
    }
  }
  return `<${iri}>`;
}

function turtleTerm(term) {
  if (term.termType === "NamedNode") return shorten(term.value);
  if (term.termType === "BlankNode") return `_:${term.value}`;
  const text = JSON.stringify(term.value);
  if (term.language) return `${text}@${term.language}`;
  if (term.datatype.value === XSD_STRING) return text;
  return `${text}^^${shorten(term.datatype.value)}`;
}

/** Triples in Turtle, grouped by subject. The type comes first. */
function turtle(quads) {
  const bySubject = Map.groupBy(quads, (quad) => turtleTerm(quad.subject));
  const blocks = [...bySubject.keys()].sort().map((subject) => {
    const statements = bySubject
      .get(subject)
      .map((quad) =>
        quad.predicate.value === RDF_TYPE
          ? ` a ${turtleTerm(quad.object)}`
          : `${turtleTerm(quad.predicate)} ${turtleTerm(quad.object)}`,
      )
      .sort();
    return `${subject} ${statements.join(";\n    ").trimStart()}.`;
  });
  const header = [...prefixes]
    .filter(([name]) => usedPrefixes.has(name))
    .map(([name, iri]) => `@prefix ${name}: <${iri}>.`);
  return `${[header.join("\n"), ...blocks].join("\n\n")}\n`;
}

/** A cell for the table and the CSV file: a prefixed name or the plain value. */
function cell(term) {
  if (!term) return "";
  if (term.termType === "NamedNode")
    return shorten(term.value).replace(/^<(.*)>$/, "$1");
  if (term.termType === "BlankNode") return `_:${term.value}`;
  return term.value;
}

function csv(columns, rows) {
  const field = (value) =>
    /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  return [columns, ...rows.map((row) => columns.map((name) => row[name]))]
    .map((values) => values.map(field).join(","))
    .join("\r\n")
    .concat("\r\n");
}

// A CONSTRUCT query gives triples, written as Turtle. A SELECT query gives
// rows, written as CSV.
const isConstruct = /\bCONSTRUCT\b/i.test(query.replace(/#.*$/gm, ""));
const output =
  outputPath ??
  path.join(
    ROOT,
    "results",
    `${path.parse(queryPath).name}.${isConstruct ? "ttl" : "csv"}`,
  );

let text;
if (isConstruct) {
  text = turtle(store.query(query));
  process.stdout.write(text);
} else {
  const columns = JSON.parse(
    store.query(query, { results_format: "application/sparql-results+json" }),
  ).head.vars;
  const rows = store
    .query(query)
    .map((binding) =>
      Object.fromEntries(
        columns.map((name) => [name, cell(binding.get(name))]),
      ),
    );
  text = csv(columns, rows);
  console.table(rows, columns);
}

mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, text);
console.log(`Result saved to ${path.relative(process.cwd(), output)}`);
