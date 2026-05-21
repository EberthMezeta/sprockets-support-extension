export interface DirectiveDefinition {
  readonly label: string;
  readonly detail: string;
  readonly insertText: string;
}

export interface AssetFile {
  readonly logicalPath: string;
  readonly ext: string;
  readonly absolutePath: string;
}
