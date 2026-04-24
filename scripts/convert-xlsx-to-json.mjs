import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import XLSX from 'xlsx';

const [inputPath = 'Baby Shower Jeopardy.xlsx', outputPath = 'src/data/gameData.json'] = process.argv.slice(2);

const slugify = (value) =>
  String(value || 'category')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'category';

const asText = (value) => (value === undefined || value === null ? '' : String(value));

const workbook = XLSX.readFile(inputPath, { cellDates: false });
const firstSheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[firstSheetName];
const rows = XLSX.utils.sheet_to_json(sheet, {
  header: 1,
  blankrows: false,
  defval: '',
  raw: true,
});

const categoryColumns = [1, 2, 3, 4, 5];
const rowStarts = [1, 5, 9, 13, 17];

const categories = categoryColumns.map((columnIndex, categoryIndex) => {
  const title = asText(rows[0]?.[columnIndex]).trim() || `Category ${categoryIndex + 1}`;

  const tiles = rowStarts.map((rowStart, rowIndex) => {
    const value = Number(rows[rowStart]?.[columnIndex]);
    const shortcutKey = asText(rows[rowStart + 3]?.[columnIndex]).trim().toUpperCase();

    if (!shortcutKey || shortcutKey === '0') {
      throw new Error(`Missing or invalid shortcut at category ${categoryIndex + 1}, row ${rowIndex + 1}`);
    }

    return {
      id: `${slugify(title)}-${Number.isFinite(value) ? value : rowIndex + 1}`,
      value: Number.isFinite(value) ? value : (rowIndex + 1) * 100,
      question: asText(rows[rowStart + 1]?.[columnIndex]),
      answer: asText(rows[rowStart + 2]?.[columnIndex]),
      shortcutKey,
      rowOrder: rowIndex + 1,
      categoryOrder: categoryIndex + 1,
    };
  });

  return { title, tiles };
});

const shortcuts = categories.flatMap((category) => category.tiles.map((tile) => tile.shortcutKey));
const duplicateShortcut = shortcuts.find((key, index) => shortcuts.indexOf(key) !== index);
if (duplicateShortcut) {
  throw new Error(`Duplicate shortcut key found: ${duplicateShortcut}`);
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(`${outputPath}.tmp`, `${JSON.stringify({ categories }, null, 2)}\n`, 'utf8');
await fs.rename(`${outputPath}.tmp`, outputPath);

console.log(`Wrote ${categories.length} categories and ${shortcuts.length} tiles to ${outputPath}`);
