import * as vscode from 'vscode';
import { statSync } from 'fs';
import { getFinderTags, FinderTagInfo } from './xattrReader';

function pickColorId(coloredIds: string[], selection: string): string | null {
  const len = coloredIds.length;
  if (len === 0) { return null; }
  switch (selection) {
    case 'first':       return coloredIds[0];
    case 'second':      return coloredIds[1] ?? null;
    case 'secondToLast': return coloredIds[len - 2] ?? null;
    case 'last':
    default:            return coloredIds[len - 1];
  }
}

function isDirectory(fsPath: string): boolean {
  try {
    return statSync(fsPath).isDirectory();
  } catch {
    return false;
  }
}

export class FinderTagDecorationProvider implements vscode.FileDecorationProvider {
  private readonly _onDidChangeFileDecorations = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  private readonly cache = new Map<string, FinderTagInfo>();

  async provideFileDecoration(uri: vscode.Uri): Promise<vscode.FileDecoration | undefined> {
    if (uri.scheme !== 'file') {
      return undefined;
    }

    const config = vscode.workspace.getConfiguration('finderTagColors');
    const applyTo: string    = config.get('applyTo', 'both');
    const tagSelection: string = config.get('tagSelection', 'last');
    const showBadge: boolean = config.get('showBadge', true);

    // Honour the applyTo setting before doing any xattr work
    if (applyTo !== 'both') {
      const dir = isDirectory(uri.fsPath);
      if (applyTo === 'foldersOnly' && !dir) { return undefined; }
      if (applyTo === 'filesOnly'   &&  dir) { return undefined; }
    }

    let info = this.cache.get(uri.fsPath);
    if (info === undefined) {
      info = await getFinderTags(uri.fsPath);
      this.cache.set(uri.fsPath, info);
    }

    const colorId = pickColorId(info.coloredIds, tagSelection);
    if (!colorId) {
      return undefined;
    }

    return {
      ...(showBadge ? { badge: '●' } : {}),
      color: new vscode.ThemeColor(colorId),
      tooltip: `Finder tags: ${info.tagNames.join(', ')}`,
    };
  }

  refresh(uris?: vscode.Uri[]): void {
    this.cache.clear();
    this._onDidChangeFileDecorations.fire(uris);
  }

  dispose(): void {
    this._onDidChangeFileDecorations.dispose();
  }
}
