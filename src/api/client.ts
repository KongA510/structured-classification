/**
 * 核心 API 调度器
 * 参考 Kong_A_Hours 项目的 client.ts 模式
 *
 * - 开发模式 (VITE_USE_MOCK=true): 调用 mock 数据
 * - 生产模式: 通过 top.aras.newIOMInnovator() 调用 Aras IOM
 */
import { buildArasBody } from './arasBody'
import { mockDispatch } from '@/mock/data'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

// ============================================================
// 公共调用接口
// ============================================================

export async function callArasMethod<T = unknown>(
  method: string,
  payload: Record<string, unknown> = {},
  options: { type?: 'json' | 'item' } = {},
): Promise<T> {
  if (USE_MOCK) {
    return mockCall<T>(method, payload)
  }
  return realCall<T>(method, payload, options)
}

// ============================================================
// Mock 调用
// ============================================================

async function mockCall<T>(
  method: string,
  payload: Record<string, unknown>,
): Promise<T> {
  // 模拟网络延迟 80-200ms
  const delay = 80 + Math.random() * 120
  await sleep(delay)
  try {
    const result = mockDispatch(method, payload)
    return result as T
  } catch (err) {
    console.error(`[Mock] method "${method}" failed:`, err)
    throw err
  }
}

// ============================================================
// 真实 Aras IOM 调用
// ============================================================

async function realCall<T>(
  method: string,
  payload: Record<string, unknown>,
  options: { type?: 'json' | 'item' },
): Promise<T> {
  try {
    const body = buildArasBody(method, payload)
    const inn = (top as Window & typeof globalThis).aras?.newIOMInnovator?.()
    if (!inn) {
      throw new Error('Aras IOM 不可用: top.aras.newIOMInnovator() 返回 null')
    }

    const resultItem = inn.applyMethod(method, body)

    if (options.type === 'item') {
      return resultItem as T
    }

    const raw = resultItem.getResult()
    return safeParseResult<T>(raw)
  } catch (err) {
    console.error(`[Aras] method "${method}" failed:`, err)
    throw err
  }
}

// ============================================================
// 结果解析（多层 fallback）
// ============================================================

function safeParseResult<T>(raw: string): T {
  // 策略 1: 直接 JSON.parse
  try {
    return JSON.parse(raw) as T
  } catch {
    // continue
  }

  // 策略 2: 从 XML 中提取 JSON
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as T
    }
  } catch {
    // continue
  }

  // 策略 3: 从 XML 提取简单文本
  try {
    const textMatch = raw.match(/>([^<]+)</)
    if (textMatch) {
      return textMatch[1] as T
    }
  } catch {
    // continue
  }

  // 兜底
  return raw as T
}

// ============================================================
// 工具
// ============================================================

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
