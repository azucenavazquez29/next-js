import { NextRequest, NextResponse } from 'next/server'
import store from '@/lib/store'
import { addLog } from '@/lib/logger'
import { Node } from '@/types'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

export async function GET() {
  await store.initialize()
  const nodes = store.getNodes()
  return NextResponse.json({ nodes, count: nodes.length })
}

export async function POST(request: NextRequest) {
  try {
    await store.initialize()
    const body = await request.json()
    const { url, name } = body

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Clean URL
    const cleanUrl = url.replace(/\/$/, '')

    // Check if already registered
    const existing = store.getNodes().find((n) => n.url === cleanUrl)
    if (existing) {
      return NextResponse.json({
        message: 'Node already registered',
        node: existing,
      })
    }

    // Try to ping the node
    let chainLength = 0
    let status: Node['status'] = 'unknown'
    
    try {
      const response = await axios.get(`${cleanUrl}/api/chain`, { timeout: 5000 })
      chainLength = response.data.length || 0
      status = 'online'
      addLog('success', `Node ${cleanUrl} is online with chain length ${chainLength}`)
    } catch {
      status = 'offline'
      addLog('warn', `Node ${cleanUrl} is offline or unreachable`)
    }

    // Extract ZeroTier IP from URL
    const urlObj = new URL(cleanUrl)
    const zerotierIp = urlObj.hostname

    const newNode: Node = {
      id: uuidv4(),
      url: cleanUrl,
      name: name || `Node-${cleanUrl}`,
      port: parseInt(urlObj.port) || 80,
      zerotier_ip: zerotierIp,
      status,
      chain_length: chainLength,
      last_seen: status === 'online' ? new Date().toISOString() : undefined,
    }

    store.registerNode(newNode)

    // Notify the new node about us (mutual registration)
    const myUrl = process.env.NEXT_PUBLIC_NODE_URL
    const myName = process.env.NEXT_PUBLIC_NODE_NAME
    
    if (myUrl && status === 'online') {
      try {
        await axios.post(
          `${cleanUrl}/api/nodes`,
          { url: myUrl, name: myName },
          { timeout: 5000 }
        )
        addLog('info', `Notified ${cleanUrl} of our existence`)
      } catch {
        addLog('warn', `Could not notify ${cleanUrl} of our existence`)
      }
    }

    return NextResponse.json({
      message: `Node registered successfully`,
      node: newNode,
    })
  } catch (error) {
    addLog('error', 'Error registering node', { error: String(error) })
    return NextResponse.json({ error: 'Failed to register node' }, { status: 500 })
  }
}
