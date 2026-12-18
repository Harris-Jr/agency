import type { ReactNode } from 'react'
import { safeHref } from '@/lib/safeHref'

/*
 * Renders rich text written in the CMS editor (Lexical JSON) as HTML.
 * Covers what the editor produces by default: paragraphs, headings, lists, quotes, links,
 * bold/italic/underline/strikethrough/code, line breaks and uploaded images.
 */

type LexicalNode = {
  type: string
  tag?: string
  text?: string
  format?: number | string
  listType?: 'bullet' | 'number' | 'check'
  checked?: boolean
  url?: string
  newTab?: boolean
  fields?: { url?: string; newTab?: boolean; linkType?: string; doc?: { value?: { slug?: string } } }
  value?: { url?: string; alt?: string } | number | string
  children?: LexicalNode[]
}

type Props = { data: { root: { children: LexicalNode[] } } | null | undefined; mediaBase?: string }

const IS_BOLD = 1
const IS_ITALIC = 2
const IS_STRIKE = 4
const IS_UNDERLINE = 8
const IS_CODE = 16

function text(node: LexicalNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? ''
  const f = typeof node.format === 'number' ? node.format : 0
  if (f & IS_CODE) out = <code>{out}</code>
  if (f & IS_BOLD) out = <strong>{out}</strong>
  if (f & IS_ITALIC) out = <em>{out}</em>
  if (f & IS_UNDERLINE) out = <u>{out}</u>
  if (f & IS_STRIKE) out = <s>{out}</s>
  return <span key={key}>{out}</span>
}

function render(nodes: LexicalNode[] | undefined, mediaBase: string): ReactNode[] {
  return (nodes ?? []).map((node, i) => {
    const kids = () => render(node.children, mediaBase)
    switch (node.type) {
      case 'text':
        return text(node, i)
      case 'linebreak':
        return <br key={i} />
      case 'paragraph':
        return <p key={i}>{kids()}</p>
      case 'heading': {
        const Tag = (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag ?? '') ? node.tag : 'h2') as 'h2'
        return <Tag key={i}>{kids()}</Tag>
      }
      case 'quote':
        return <blockquote key={i}>{kids()}</blockquote>
      case 'list':
        return node.listType === 'number' ? <ol key={i}>{kids()}</ol> : <ul key={i}>{kids()}</ul>
      case 'listitem':
        return <li key={i}>{kids()}</li>
      case 'link':
      case 'autolink': {
        const href =
          node.fields?.linkType === 'internal' && node.fields.doc?.value?.slug
            ? `/${node.fields.doc.value.slug}`
            : (safeHref(node.fields?.url ?? node.url) ?? '#')
        const newTab = node.fields?.newTab ?? node.newTab
        return (
          <a key={i} href={href} {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {kids()}
          </a>
        )
      }
      case 'upload': {
        const v = typeof node.value === 'object' ? node.value : null
        if (!v?.url) return null
        const src = /^https?:\/\//.test(v.url) ? v.url : `${mediaBase}${v.url}`
        // eslint-disable-next-line @next/next/no-img-element
        return <img key={i} src={src} alt={v.alt ?? ''} loading="lazy" decoding="async" />
      }
      case 'horizontalrule':
        return <hr key={i} />
      default:
        return node.children ? <span key={i}>{kids()}</span> : null
    }
  })
}

export function RichText({ data, mediaBase = '' }: Props) {
  if (!data?.root?.children) return null
  return <>{render(data.root.children, mediaBase)}</>
}
