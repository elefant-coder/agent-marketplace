import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    console.error('CLERK_WEBHOOK_SECRET is not set')
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    )
  }

  // Get the headers
  const headerPayload = await headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json(
      { error: 'Missing svix headers' },
      { status: 400 }
    )
  }

  // Get the body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Create a new Svix instance with your secret
  const wh = new Webhook(WEBHOOK_SECRET)

  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    )
  }

  // Handle the webhook event
  const eventType = evt.type

  switch (eventType) {
    case 'user.created': {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data
      const email = email_addresses?.[0]?.email_address

      console.log('User created:', {
        clerkId: id,
        email,
        name: `${first_name || ''} ${last_name || ''}`.trim(),
        imageUrl: image_url,
      })

      // TODO: データベースにユーザーを作成
      // await db.insert(users).values({
      //   clerkId: id,
      //   email,
      //   name: `${first_name || ''} ${last_name || ''}`.trim(),
      //   avatarUrl: image_url,
      // })

      break
    }

    case 'user.updated': {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data
      const email = email_addresses?.[0]?.email_address

      console.log('User updated:', {
        clerkId: id,
        email,
        name: `${first_name || ''} ${last_name || ''}`.trim(),
        imageUrl: image_url,
      })

      // TODO: データベースのユーザー情報を更新
      // await db.update(users)
      //   .set({
      //     email,
      //     name: `${first_name || ''} ${last_name || ''}`.trim(),
      //     avatarUrl: image_url,
      //   })
      //   .where(eq(users.clerkId, id))

      break
    }

    case 'user.deleted': {
      const { id } = evt.data

      console.log('User deleted:', { clerkId: id })

      // TODO: データベースからユーザーを削除（またはソフトデリート）
      // await db.delete(users).where(eq(users.clerkId, id))

      break
    }

    default:
      console.log(`Unhandled webhook event: ${eventType}`)
  }

  return NextResponse.json({ received: true })
}
