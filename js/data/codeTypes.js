/** Exercise types that a program checks. Everything else is a question. */
const CODE_TYPES = new Set(['code', 'ts-code', 'react-code', 'css-code', 'html-code', 'dom-code', 'sql-code', 'node-code', 'php-code', 'go-code', 'csharp-code', 'ruby-code', 'kotlin-code', 'swift-code', 'rust-code']);
export const isCodeType = type => CODE_TYPES.has(type);
