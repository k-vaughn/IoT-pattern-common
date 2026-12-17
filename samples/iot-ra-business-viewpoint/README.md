# IoT RA Business Viewpoint (sample)

In-repo sample viewpoint of the IoT Reference Architecture.

```bash
xmllint --noout --schema ../../schemas/viewpoint.xsd viewpoint.xml
cd ../../tools/pattern-pages && npm install
node src/cli.js --root ../../samples/iot-ra-business-viewpoint --out site
```
