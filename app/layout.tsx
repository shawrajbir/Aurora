import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from './components/Navbar'
import { AuthProvider } from '@/lib/auth-context'
import { ErrorBoundary } from './components/ErrorBoundary'
import DynamicOverlay from './components/DynamicOverlay'

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-inter',
})

export const viewport: Viewport = {
    themeColor: '#020617',
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
}

export const metadata: Metadata = {
    title: 'Aurora | Intelligence Engine',
    description: 'Master the complex geometry of global markets with the world\'s most advanced AI-Guided Trading Platform.',
    keywords: ['Trading', 'AI', 'Finance', 'Crypto', 'Stocks', 'Market Analysis'],
    authors: [{ name: 'Aurora Systems' }],
    metadataBase: new URL('https://aurora.ai'),
    openGraph: {
        title: 'Aurora | Intelligence Engine',
        description: 'Where Capital Meets Intelligence',
        type: 'website',
        locale: 'en_US',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className="scroll-smooth">
            <body className={`${inter.className} bg-[#020617] antialiased`}>
                <ErrorBoundary>
                    <AuthProvider>
                        <Navbar />
                        {children}
                        <DynamicOverlay />
                    </AuthProvider>
                </ErrorBoundary>
            </body>
        </html>
    )
}
