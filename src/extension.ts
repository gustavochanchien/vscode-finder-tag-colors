import * as vscode from 'vscode';
import { FinderTagDecorationProvider } from './tagDecorator';

export function activate(context: vscode.ExtensionContext): void {
  const provider = new FinderTagDecorationProvider();

  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(provider),

    vscode.commands.registerCommand('finderTagColors.refresh', () => {
      provider.refresh();
      vscode.window.setStatusBarMessage('Finder Tag Colors: Refreshed', 2000);
    }),

    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('finderTagColors')) {
        provider.refresh();
      }
    }),

    provider,
  );
}

export function deactivate(): void {}
