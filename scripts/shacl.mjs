import { readFileSync } from "node:fs";

import rdfDataModel from "@rdfjs/data-model";
import rdfDataset from "@rdfjs/dataset";
import { Store } from "oxigraph";
import { Validator } from "shacl-engine";
import { targetResolvers, validations } from "shacl-engine/sparql.js";

const ONTOLOGY = new URL("../semantic/bcfOWL.ttl", import.meta.url);
const SHAPES = new URL("../semantic/bcf-shapes.ttl", import.meta.url);
const SH = "http://www.w3.org/ns/shacl#";

// The sh:class checks need the ontology for the subclasses, and the standard
// PROV-O subclasses of prov:Agent.
const PROV_AGENT_AXIOMS = `
@prefix prov: <http://www.w3.org/ns/prov#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
prov:Person rdfs:subClassOf prov:Agent .
prov:Organization rdfs:subClassOf prov:Agent .
prov:SoftwareAgent rdfs:subClassOf prov:Agent .
`;

function load(store, file) {
  store.load(readFileSync(file, "utf8"), { format: "text/turtle" });
}

async function validate(dataset) {
  const shapes = new Store();
  load(shapes, ONTOLOGY);
  load(shapes, SHAPES);
  shapes.load(PROV_AGENT_AXIOMS, { format: "text/turtle" });
  const data = new Store();
  load(data, dataset);
  load(data, ONTOLOGY);

  // shacl-engine needs one factory for terms and datasets. The methods of
  // @rdfjs/data-model are on its prototype, so a spread copy loses them.
  const factory = Object.create(rdfDataModel);
  factory.dataset = (...args) => rdfDataset.dataset(...args);
  const validator = new Validator(rdfDataset.dataset(shapes.match()), {
    factory,
    targetResolvers,
    validations,
  });
  const report = await validator.validate({
    dataset: rdfDataset.dataset(data.match()),
  });

  return report.results.map((result) => {
    const component = result.constraintComponent?.value ?? "";
    return {
      focusNode: result.focusNode?.term?.value ?? "",
      path: result.path?.[0]?.predicates?.[0]?.value ?? "",
      message:
        result.message?.map((term) => term.value).join("; ") ||
        component.replace(SH, "sh:"),
    };
  });
}

const [dataset, extra] = process.argv.slice(2);
if (!dataset || extra) {
  console.error("Usage: npm run shacl -- <graph.ttl>");
  process.exit(1);
}
const violations = await validate(dataset);
if (violations.length === 0) {
  console.log("The graph conforms to the bcfOWL shapes.");
} else {
  console.log(JSON.stringify(violations, null, 2));
  process.exitCode = 1;
}
