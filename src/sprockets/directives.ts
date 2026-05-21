import type { DirectiveDefinition } from '../types';

export const JS_DIRECTIVES: readonly DirectiveDefinition[] = [
  { label: '//= require',         detail: 'Require a single file',            insertText: '//= require '         },
  { label: '//= require_tree',    detail: 'Require all files in directory',   insertText: '//= require_tree '    },
  { label: '//= require_self',    detail: "Include this file's own content",  insertText: '//= require_self'     },
  { label: '//= depend_on',       detail: 'Declare dependency (no include)',  insertText: '//= depend_on '       },
  { label: '//= depend_on_asset', detail: 'Declare asset dependency',         insertText: '//= depend_on_asset ' },
  { label: '//= stub',            detail: 'Prevent file from being required', insertText: '//= stub '            },
  { label: '//= link',            detail: 'Force-link file to output',        insertText: '//= link '            },
  { label: '//= link_tree',       detail: 'Force-link all files in dir',      insertText: '//= link_tree '       },
];

export const CSS_DIRECTIVES: readonly DirectiveDefinition[] = [
  { label: '*= require',      detail: 'Require a single file',            insertText: '*= require '      },
  { label: '*= require_tree', detail: 'Require all files in directory',   insertText: '*= require_tree ' },
  { label: '*= require_self', detail: "Include this file's own content",  insertText: '*= require_self'  },
  { label: '*= depend_on',    detail: 'Declare dependency (no include)',  insertText: '*= depend_on '    },
  { label: '*= stub',         detail: 'Prevent file from being required', insertText: '*= stub '         },
  { label: '*= link',         detail: 'Force-link file to output',        insertText: '*= link '         },
];

export const DIRECTIVE_DOCS: Readonly<Record<string, string>> = {
  require: [
    '**`//= require <logical_path>`**', '',
    'Inserts the contents of the asset identified by `logical_path` once.',
    'Repeated requires of the same path are silently skipped.',
    '', '_CSS variant:_ `*= require <logical_path>`',
  ].join('\n'),

  require_tree: [
    '**`//= require_tree <directory>`**', '',
    'Recursively requires every file in the given directory.',
    'Use `.` to require all files in the current directory.',
    '', '_CSS variant:_ `*= require_tree <directory>`',
  ].join('\n'),

  require_self: [
    '**`//= require_self`**', '',
    'Inserts the body of the current file at this position.',
    'Useful when the file provides globals that other required files depend on.',
    '', '_CSS variant:_ `*= require_self`',
  ].join('\n'),

  depend_on: [
    '**`//= depend_on <path>`**', '',
    'Declares that this file depends on `<path>` for caching purposes.',
    'Does **not** include the dependency in the output.',
  ].join('\n'),

  depend_on_asset: [
    '**`//= depend_on_asset <logical_path>`**', '',
    'Like `depend_on` but uses the Sprockets logical path.',
    'Triggers cache invalidation when the referenced asset changes.',
  ].join('\n'),

  stub: [
    '**`//= stub <logical_path>`**', '',
    'Excludes `<logical_path>` from the bundle.',
    'Any `require` of that path anywhere in the dependency tree is ignored.',
  ].join('\n'),

  link: [
    '**`//= link <logical_path>`**', '',
    '*(Sprockets 4+)* Forces `<logical_path>` to be compiled and written',
    'to the output directory without including its contents here.',
  ].join('\n'),

  link_tree: [
    '**`//= link_tree <directory>`**', '',
    '*(Sprockets 4+)* Like `link` but applied to every file in `<directory>`.',
  ].join('\n'),
};

// Used by SprocketsHoverProvider to identify which word on a line is a directive
export const DIRECTIVE_PATTERN = /(?:\/\/=|\*=)\s*(\w+)/;
