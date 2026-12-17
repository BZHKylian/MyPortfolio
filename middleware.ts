import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const url = request.nextUrl
    const hostname = (request.headers.get('host') || '').toLowerCase()

    const fallbackDomain =
        process.env.NODE_ENV === 'production' ? 'kylianhouedec.fr' : 'localhost:3000'
    const rawRootDomain = process.env.ROOTDOMAIN || fallbackDomain
    const rootDomain = rawRootDomain
        .replace(/^https?:\/\//, '')
        .replace(/\/+$/, '')
        .replace(/^admin\./i, '')

    // Fichiers statiques : on laisse Next.js les servir directement depuis public/
    if (url.pathname.match(/\.(png|jpg|jpeg|svg|ico|css|js|json|webp|avif|woff2?)$/i)) {
        return NextResponse.next()
    }

    const isAdminSubdomain = hostname.startsWith('admin.')

    // 1. Si l'utilisateur visite le sous-domaine admin
    if (isAdminSubdomain) {
        const cleanPathname = url.pathname === '/' ? '' : url.pathname
        const targetPath = cleanPathname.startsWith('/admin')
            ? cleanPathname
            : `/admin${cleanPathname}`

        if (targetPath === url.pathname) {
            return NextResponse.next()
        }

        const rewriteUrl = request.nextUrl.clone()
        rewriteUrl.pathname = targetPath
        return NextResponse.rewrite(rewriteUrl)
    }

    // 2. Si l'utilisateur tape /admin sur le domaine principal -> redirection vers admin.<rootDomain>
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
        const isLocal = rootDomain.startsWith('localhost')
        const protocol =
            request.headers.get('x-forwarded-proto') || (isLocal ? 'http' : 'https')
        const adminHost = `admin.${rootDomain}`
        const restPath = url.pathname.slice('/admin'.length) || '/'

        return NextResponse.redirect(`${protocol}://${adminHost}${restPath}${url.search}`)
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}