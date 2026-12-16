import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const url = request.nextUrl
    const hostname = request.headers.get('host') || ''

    const fallbackDomain =
        process.env.NODE_ENV === 'production' ? 'kylianhouedec.fr' : 'localhost:3000'
    const rawRootDomain = process.env.ROOTDOMAIN || fallbackDomain
    const rootDomain = rawRootDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '')

    // Fichiers statiques : on laisse Next.js les servir directement depuis public/
    if (url.pathname.match(/\.(png|jpg|jpeg|svg|ico|css|js|json|webp|woff2?)$/i)) {
        return NextResponse.next()
    }

    // 1. Si l'utilisateur visite le sous-domaine admin
    if (hostname.startsWith('admin.')) {
        const targetPath = url.pathname === '/' ? '/admin' : `/admin${url.pathname}`
        return NextResponse.rewrite(new URL(targetPath, request.url))
    }

    // 2. Si l'utilisateur tape /admin sur le domaine principal
    if (url.pathname.startsWith('/admin')) {
        const isLocal = rootDomain.startsWith('localhost')
        const protocol =
            request.headers.get('x-forwarded-proto') || (isLocal ? 'http' : 'https')
        const adminHost = `admin.${rootDomain}`
        const restPath = url.pathname.slice('/admin'.length)
        const cleanPath = restPath.startsWith('/') || restPath === '' ? restPath : `/${restPath}`

        return NextResponse.redirect(`${protocol}://${adminHost}${cleanPath}${url.search}`)
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}