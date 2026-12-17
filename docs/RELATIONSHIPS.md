# Pattern and schema relationships

Registry sidecars use typed `[[related]]` entries. Avoid overloading “specialization”
for pattern-to-pattern links that are not true structural extensions.

## Relationship kinds

| `relationship` | Use when |
|----------------|----------|
| `extends-schema` | An XSD (or schema module) structurally extends another schema. |
| `conforms-to` | Prefer the dedicated `[[conforms_to]]` field for schema conformance of an instance. |
| `aligns-with` | Addresses the same (and possibly additional) concerns with different naming, structure, or presentation — **not** a straight extension. |
| `based-on` | Derived from or informed by another pattern without claiming subtype semantics. |
| `specializes` | True subtype / profile that preserves and narrows the parent’s structure. Use sparingly for patterns. |

## Example (ARC-IT)

- ARC-IT (architecture pattern) **aligns-with** the IoT Reference Architecture.
- ARC-IT Enterprise Viewpoint **aligns-with** the IoT RA Business Viewpoint.

Both relationships record shared concern coverage without implying that ARC-IT is an XSD-style specialization of those IoT RA artifacts.
