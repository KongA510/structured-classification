/**
 * Aras IOM SOAP XML body 构造器
 * 参考 Kong_A_Hours 项目的 arasBody.ts 模式
 */

type BodyBuilder = (payload: Record<string, unknown>) => string

/** 默认 XML body 生成：将 payload 的 key-value 转成 XML 节点 */
export function defaultBody(payload: Record<string, unknown>): string {
  const items: string[] = []
  for (const [key, value] of Object.entries(payload)) {
    let serialized: string
    if (typeof value === 'object' && value !== null) {
      serialized = JSON.stringify(value)
    } else {
      serialized = String(value ?? '')
    }
    items.push(`<${key}>${escapeXml(serialized)}</${key}>`)
  }
  return `<Body>${items.join('')}</Body>`
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// 可在此注册各 method 的专用 XML builder
const BUILDERS: Record<string, BodyBuilder> = {}

export function registerBodyBuilder(
  method: string,
  builder: BodyBuilder,
): void {
  BUILDERS[method] = builder
}

/**
 * 根据 method 和 payload 构造 Aras IOM 所需的 SOAP body XML
 */
export function buildArasBody(
  method: string,
  payload: Record<string, unknown>,
): string {
  const builder = BUILDERS[method]
  if (builder) {
    return builder(payload)
  }
  return defaultBody(payload)
}
