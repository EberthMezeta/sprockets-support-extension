import * as vscode from 'vscode';
import { DIRECTIVE_DOCS, DIRECTIVE_PATTERN } from './directives';

export class SprocketsHoverProvider implements vscode.HoverProvider {
  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.Hover | undefined {
    const line      = document.lineAt(position).text;
    const match     = DIRECTIVE_PATTERN.exec(line);
    if (!match) { return undefined; }

    const doc = DIRECTIVE_DOCS[match[1]];
    if (!doc) { return undefined; }

    const content = new vscode.MarkdownString(doc);
    content.isTrusted = false; // directive names come from the editor, not extension data
    return new vscode.Hover(content);
  }
}
