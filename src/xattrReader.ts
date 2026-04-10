import { execFile } from 'child_process';
import { promisify } from 'util';
import * as bplist from 'bplist-parser';

const execFileAsync = promisify(execFile);

// Finder color number → VS Code ThemeColor ID
// 0 = None, 1 = Gray, 2 = Green, 3 = Purple, 4 = Blue, 5 = Yellow, 6 = Red, 7 = Orange
const COLOR_IDS: Array<string | null> = [
  null,               // 0 = no color
  'finderTag.gray',   // 1
  'finderTag.green',  // 2
  'finderTag.purple', // 3
  'finderTag.blue',   // 4
  'finderTag.yellow', // 5
  'finderTag.red',    // 6
  'finderTag.orange', // 7
];

const XATTR_KEY = 'com.apple.metadata:_kMDItemUserTags';

export interface FinderTagInfo {
  /** ThemeColor IDs for every tag that carries a color, in assignment order */
  coloredIds: string[];
  /** Names of all tags on the file, including uncolored ones */
  tagNames: string[];
}

export async function getFinderTags(filePath: string): Promise<FinderTagInfo> {
  if (process.platform !== 'darwin') {
    return { coloredIds: [], tagNames: [] };
  }

  try {
    const { stdout } = await execFileAsync('xattr', ['-px', XATTR_KEY, filePath]);

    const hex = stdout.replace(/\s/g, '');
    if (!hex) {
      return { coloredIds: [], tagNames: [] };
    }

    const buffer = Buffer.from(hex, 'hex');
    const parsed = bplist.parseBuffer(buffer) as Array<string[]>;
    const tags: string[] = parsed[0];

    if (!Array.isArray(tags) || tags.length === 0) {
      return { coloredIds: [], tagNames: [] };
    }

    const tagNames: string[] = [];
    const coloredIds: string[] = [];

    for (const tag of tags) {
      const parts = tag.split('\n');
      tagNames.push(parts[0]);
      const colorNum = parseInt(parts[1], 10);
      if (!isNaN(colorNum) && colorNum > 0 && colorNum < COLOR_IDS.length) {
        const colorId = COLOR_IDS[colorNum];
        if (colorId) {
          coloredIds.push(colorId);
        }
      }
    }

    return { coloredIds, tagNames };
  } catch {
    return { coloredIds: [], tagNames: [] };
  }
}
