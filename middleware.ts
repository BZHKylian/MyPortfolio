import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const url = request.nextUrl
    const hostname = request.headers.get('host') || ''

    const rootDomain = process.env.NODE_ENV === 'production' ? process.env.ROOTDOMAIN : 'localhost:3000'

    // 🛑 SOLUTION : Si c'est un fichier statique (image, icône, css, js...), 
    // on ne touche à rien et on laisse Next.js le chercher normalement dans public/
    if (url.pathname.match(/\.(png|jpg|jpeg|svg|ico|css|js|json|webp)$/)) {
        return NextResponse.next()
    }

    // 1. Si l'utilisateur visite le sous-domaine admin
    if (hostname.startsWith('admin.')) {
        return NextResponse.rewrite(new URL(`/admin${url.pathname}`, request.url))
    }

    // 2. Si l'utilisateur tape monsite.com/admin
    if (url.pathname.startsWith('/admin')) {
        const protocol = request.headers.get('x-forwarded-proto') || 'http'
        const adminHost = `admin.${rootDomain}`
        const cleanPath = url.pathname.replace('/admin', '')
        
        return NextResponse.redirect(`${protocol}://${adminHost}${cleanPath}`)
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}