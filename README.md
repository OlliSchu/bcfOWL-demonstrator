# bcfOWL Demonstrator

Run the competency questions of [bcfOWL 1.0.0](https://github.com/Design-Computation-RWTH/bcfOWL) on a Domhof 6 dataset, and check the dataset against the
[bcf-shapes](https://github.com/Design-Computation-RWTH/bcf-shapes) SHACL profile.

bcfOWL composes BCF from established vocabularies. The capture of a picture is a `sosa:Observation` with a `spot:PointSpace` pose and a `dcat:Dataset` result. A BCF Viewpoint only refers to the capture.

## Scenario

[`data/domhof.ttl`](data/domhof.ttl) follows the scenario of the bcfOWL chapter. It contains 420 triples.

1. On 2 October 2025, the inspector Anna Keller takes five pictures at Domhof 6, from the facade up to the attic.
2. In the afternoon, she creates a Topic for Pictures 1, 2, 4, and 5. She assigns the Topics to Markus Weber.
3. On 6 October, Markus Weber sets the crack Topic (Picture 2) to "In progress". He adds a comment with a view from the BIM viewer.
4. The damaged window seal on Picture 3 has no Topic.

The capture times, the field of view, and the aspect ratio of Pictures 1 to 5 come from the EXIF data of the original files. The pose of Picture 3, the model view, the Topic times, and the IFC GUIDs are set by hand. The GUIDs do not identify elements in the Domhof 6 IFC model.

The distributions name the original files, but this repository does not include them. The poses refer to storeys and plans that are not in the dataset. All IRIs use placeholder namespaces (`https://example.org/...`).

## Competency questions

Group A comes from the BCF specifications. Group B comes from the picture documentation use case and uses BCF together with other vocabularies.

| ID     | Question                                                                          | Command                                                                           | Query                                                                   | Result                                                         |
| ------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| CQ-BA0 | Which Projects are in the graph, and what are their extensions?                   | `npm run query -- queries/domhof/cq-ba0-projects-and-extensions.sparql`           | [query](queries/domhof/cq-ba0-projects-and-extensions.sparql)           | [Turtle](results/cq-ba0-projects-and-extensions.ttl)           |
| CQ-BA1 | Which Topics belong to Project X?                                                 | `npm run query -- queries/domhof/cq-ba1-topics-for-project.sparql`                | [query](queries/domhof/cq-ba1-topics-for-project.sparql)                | [CSV](results/cq-ba1-topics-for-project.csv)                   |
| CQ-BA2 | Which Comments and Viewpoints belong to Topic Y?                                  | `npm run query -- queries/domhof/cq-ba2-comments-and-viewpoints-for-topic.sparql` | [query](queries/domhof/cq-ba2-comments-and-viewpoints-for-topic.sparql) | [Turtle](results/cq-ba2-comments-and-viewpoints-for-topic.ttl) |
| CQ-BA3 | Which status, type, and priority does Topic Y have?                               | `npm run query -- queries/domhof/cq-ba3-topic-status-type-priority.sparql`        | [query](queries/domhof/cq-ba3-topic-status-type-priority.sparql)        | [CSV](results/cq-ba3-topic-status-type-priority.csv)           |
| CQ-BA4 | Who created or last modified Topic Y, and when?                                   | `npm run query -- queries/domhof/cq-ba4-topic-creator-and-last-modifier.sparql`   | [query](queries/domhof/cq-ba4-topic-creator-and-last-modifier.sparql)   | [CSV](results/cq-ba4-topic-creator-and-last-modifier.csv)      |
| CQ-BA5 | To whom is Topic Y assigned, and with which due date?                             | `npm run query -- queries/domhof/cq-ba5-topic-assignee-and-due-date.sparql`       | [query](queries/domhof/cq-ba5-topic-assignee-and-due-date.sparql)       | [CSV](results/cq-ba5-topic-assignee-and-due-date.csv)          |
| CQ-BA6 | Which Topics reference the building element with GUID Z?                          | `npm run query -- queries/domhof/cq-ba6-topics-by-selected-ifc-guid.sparql`       | [query](queries/domhof/cq-ba6-topics-by-selected-ifc-guid.sparql)       | [CSV](results/cq-ba6-topics-by-selected-ifc-guid.csv)          |
| CQ-BA7 | Which camera parameters does Viewpoint V define?                                  | `npm run query -- queries/domhof/cq-ba7-viewpoint-camera-parameters.sparql`       | [query](queries/domhof/cq-ba7-viewpoint-camera-parameters.sparql)       | [CSV](results/cq-ba7-viewpoint-camera-parameters.csv)          |
| CQ-BA8 | How did the status of Topic Y change over time, and who changed it when?          | `npm run query -- queries/domhof/cq-ba8-topic-status-history.sparql`              | [query](queries/domhof/cq-ba8-topic-status-history.sparql)              | [CSV](results/cq-ba8-topic-status-history.csv)                 |
| CQ-BB1 | Which pictures document damage D, independent of any BCF context?                 | `npm run query -- queries/domhof/cq-bb1-pictures-documenting-damage.sparql`       | [query](queries/domhof/cq-bb1-pictures-documenting-damage.sparql)       | [CSV](results/cq-bb1-pictures-documenting-damage.csv)          |
| CQ-BB2 | Where in the building was picture F captured?                                     | `npm run query -- queries/domhof/cq-bb2-picture-capture-location.sparql`          | [query](queries/domhof/cq-bb2-picture-capture-location.sparql)          | [CSV](results/cq-bb2-picture-capture-location.csv)             |
| CQ-BB3 | Which Topics concern damages at building element W?                               | `npm run query -- queries/domhof/cq-bb3-topics-for-damage-at-element.sparql`      | [query](queries/domhof/cq-bb3-topics-for-damage-at-element.sparql)      | [CSV](results/cq-bb3-topics-for-damage-at-element.csv)         |
| CQ-BB4 | Which camera and which settings were used to capture picture F?                   | `npm run query -- queries/domhof/cq-bb4-picture-camera-and-settings.sparql`       | [query](queries/domhof/cq-bb4-picture-camera-and-settings.sparql)       | [CSV](results/cq-bb4-picture-camera-and-settings.csv)          |
| CQ-BB5 | Which pictures existed before Topic Y was created and were referenced afterwards? | `npm run query -- queries/domhof/cq-bb5-pictures-existing-before-topic.sparql`    | [query](queries/domhof/cq-bb5-pictures-existing-before-topic.sparql)    | [CSV](results/cq-bb5-pictures-existing-before-topic.csv)       |
| CQ-BB6 | Which photographed damages do not yet have an associated Topic?                   | `npm run query -- queries/domhof/cq-bb6-documented-damages-without-topic.sparql`  | [query](queries/domhof/cq-bb6-documented-damages-without-topic.sparql)  | [CSV](results/cq-bb6-documented-damages-without-topic.csv)     |

Each query has an `.expected.json` file with its result next to it.

CQ-BB1 and CQ-BB2 use no bcfOWL terms in their graph patterns. CQ-BB6 uses bcfOWL terms only in its negation: no Topic refers to a picture of the damage. On a graph without bcfOWL statements, CQ-BB6 returns all photographed damages.

CQ-BB2 returns the local pose of a picture in its immediate reference space. The absolute pose needs the parent spaces, which this dataset does not contain.

Each query has at least one resource that its filter must exclude. For example, CQ-BB5 must exclude the model view, because Markus Weber made it after the Topic was created.

## Run the queries

Use Node.js 22 or later. In the repository folder, run these commands.

```sh
npm install
npm run query -- queries/domhof/cq-ba8-topic-status-history.sparql
```

The command prints a table and writes [`results/cq-ba8-topic-status-history.csv`](results/cq-ba8-topic-status-history.csv). A query in `queries/<dataset>/` runs on `data/<dataset>.ttl`. The command writes the result of a CONSTRUCT query as Turtle. The table and the files use the prefixes of the dataset and of the query. Give a second argument to write the result to a different file.

To check a graph against the bcfOWL shapes, give its Turtle file.

```sh
npm run shacl -- data/domhof.ttl
```

The dataset contains four errors on purpose. No competency question reads the affected statements. The command prints one violation for each error and stops with exit code 1.

| Error | Resource    | What is wrong                                                                          | Shape                         |
| ----- | ----------- | -------------------------------------------------------------------------------------- | ----------------------------- |
| 1     | Topic 1     | A client added "In progress" but did not remove "Open". OWL accepts both.              | `sh:maxCount 1`               |
| 2     | Topic 4     | The status "New" is a `bcfOWL:TopicStatus`, but not in the project scheme.             | SHACL-SPARQL constraint       |
| 3     | Viewpoint 5 | The capture has no aspect ratio. The picture alone is complete, the BCF camera is not. | `PerspectiveObservationShape` |
| 4     | Topic 5     | The due date is an `xsd:date`, not an `xsd:dateTime`.                                  | `sh:datatype`                 |

The comments "SHACL error 1" to "SHACL error 4" in
[`data/domhof.ttl`](data/domhof.ttl) mark the statements.

## Tests

Run `npm test`. The test loads the dataset into Oxigraph in memory. It runs all queries and compares the results with the `.expected.json` files in [`queries/`](queries/).

The files in [`results/`](results/) are for the reader. The test does not use them. If a query result changes, run the query again to update its file.

## Related repositories

- [bcfOWL](https://github.com/Design-Computation-RWTH/bcfOWL): the ontology
- [bcf-shapes](https://github.com/Design-Computation-RWTH/bcf-shapes): the SHACL profile

## Authors and license

Oliver Schulz developed this repository with the aid of agentic coding tools (Claude and Codex). All content is the responsibility of Oliver Schulz, [Design Computation, RWTH Aachen University](https://dc.rwth-aachen.de/).

The code in [`scripts/`](scripts/) and [`tests/`](tests/) is [MIT](LICENSE). The dataset in [`data/`](data/), the queries in [`queries/`](queries/), and the results in [`results/`](results/) are [CC BY 4.0](LICENSE-DATA). The copies in [`semantic/`](semantic/) keep the license of their source repositories, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Cite as

Schulz, O. (2026). _bcfOWL Demonstrator: Domhof 6 dataset and bcfOWL competency questions_ (Version 0.1.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.24599979

[`CITATION.cff`](CITATION.cff) contains the same metadata in a machine-readable format.
