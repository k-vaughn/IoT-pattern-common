import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_DIR = path.resolve(__dirname, "../../../schemas/json");

const SCHEMA_BY_TYPE = {
  PatternDescription: "architecture-pattern.schema.json",
  Viewpoint: "viewpoint.schema.json",
  View: "view.schema.json",
};

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function createValidator() {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  const defs = loadJson(path.join(SCHEMA_DIR, "defs.schema.json"));
  ajv.addSchema(defs);

  for (const file of [
    "architecture-pattern.schema.json",
    "viewpoint.schema.json",
    "view.schema.json",
  ]) {
    ajv.addSchema(loadJson(path.join(SCHEMA_DIR, file)));
  }

  return ajv;
}

export function validatePatternDocument(doc, ajv = createValidator()) {
  const type = doc?.documentType;
  const schemaFile = SCHEMA_BY_TYPE[type];
  if (!schemaFile) {
    return {
      ok: false,
      errors: [
        {
          message: `Unknown or missing documentType (expected one of ${Object.keys(SCHEMA_BY_TYPE).join(", ")})`,
        },
      ],
    };
  }
  const schemaId = loadJson(path.join(SCHEMA_DIR, schemaFile)).$id;
  const validate = ajv.getSchema(schemaId);
  const ok = validate(doc);
  return { ok, errors: ok ? [] : validate.errors || [] };
}

export function loadAndValidate(filePath, ajv = createValidator()) {
  const doc = loadJson(filePath);
  const result = validatePatternDocument(doc, ajv);
  return { doc, ...result };
}
