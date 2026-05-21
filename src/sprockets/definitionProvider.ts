import * as vscode from 'vscode';
import type { AssetScanner } from './assetScanner';

// Captures the logical path portion only — used to compute originSelectionRange
const REQUIRE_RE = /^\s*(?:\/\/=|\/\*=|\*=)\s*(?:require|depend_on|depend_on_asset)\s+(\S+)/;

export class SprocketsDefinitionProvider implements vscode.DefinitionProvider {
  constructor(private readonly scanner: AssetScanner) {}

  provideDefinition(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.LocationLink[] | undefined {
    const line  = document.lineAt(position).text;
    const match = REQUIRE_RE.exec(line);
    if (!match) { return undefined; }

    const logicalPath = match[1];
    const root = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;
    if (!root) { return undefined; }

    const absolutePath = this.scanner.findDefinition(root, logicalPath);
    if (!absolutePath) { return undefined; }

    // Highlight only the logical path, not the directive keyword
    const pathStart = match.index + match[0].length - match[1].length;
    const pathEnd   = match.index + match[0].length;
    const originSelectionRange = new vscode.Range(
      position.line, pathStart,
      position.line, pathEnd,
    );

    return [{
      originSelectionRange,
      targetUri:             vscode.Uri.file(absolutePath),
      targetRange:           new vscode.Range(0, 0, 0, 0),
      targetSelectionRange:  new vscode.Range(0, 0, 0, 0),
    }];
  }
}
