import { zipSync, strToU8 } from "fflate";
const esc = (x) =>
  String(x ?? "")
    .replace(/[\x00-\x08\x0B-\x1F\x7F]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function workbook(tables) {
  const ns = "http://schemas.openxmlformats.org/",
    sheet = ns + "spreadsheetml/2006/main",
    rel = ns + "officeDocument/2006/relationships";
  const parts = {};
  const put = (file, data) =>
    (parts[file] = strToU8('<?xml version="1.0" encoding="UTF-8"?>' + data));
  const links = (paths) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships">' +
    paths
      .map(
        ([path, type], i) =>
          '<Relationship Id="r' +
          i +
          '" Type="' +
          rel +
          "/" +
          type +
          '" Target="' +
          path +
          '"/>',
      )
      .join("") +
    "</Relationships>";
  const names = Object.keys(tables);
  put(
    "[Content_Types].xml",
    '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      names
        .map(
          (_, i) =>
            '<Override PartName="/xl/worksheets/s' +
            i +
            '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>',
        )
        .join("") +
      "</Types>",
  );
  put("_rels/.rels", links([["xl/workbook.xml", "officeDocument"]]));
  put(
    "xl/_rels/workbook.xml.rels",
    links(names.map((_, i) => ["worksheets/s" + i + ".xml", "worksheet"])),
  );
  put(
    "xl/workbook.xml",
    '<workbook xmlns="' +
      sheet +
      '" xmlns:r="' +
      rel +
      '"><sheets>' +
      names
        .map(
          (n, i) =>
            '<sheet name="' +
            esc(n) +
            '" sheetId="' +
            (i + 1) +
            '" r:id="r' +
            i +
            '"/>',
        )
        .join("") +
      "</sheets></workbook>",
  );
  names.forEach((n, i) =>
    put(
      "xl/worksheets/s" + i + ".xml",
      '<worksheet xmlns="' +
        sheet +
        '"><cols><col min="1" max="12" width="27" customWidth="1"/></cols><sheetData>' +
        tables[n]
          .map(
            (row, j) =>
              '<row r="' +
              (j + 1) +
              '">' +
              row
                .map(
                  (v, k) =>
                    '<c r="' +
                    String.fromCharCode(65 + k) +
                    (j + 1) +
                    '" ' +
                    (typeof v === "number"
                      ? 't="n"><v>' + v + "</v>"
                      : 't="inlineStr"><is><t>' + esc(v) + "</t></is>") +
                    "</c>",
                )
                .join("") +
              "</row>",
          )
          .join("") +
        "</sheetData></worksheet>",
    ),
  );
  return zipSync(parts);
}
