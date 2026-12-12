import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "@remix-run/react";
import type { MetaFunction, LinksFunction } from "@remix-run/cloudflare";
import Footer from "./components/footer";
import "./tailwind.css";

export const meta: MetaFunction = () => {
    const description = "Catch development emails in a local SMTP inbox. Compare mobile and desktop layouts, inspect headers and copy verification codes on macOS, Windows and Linux.";
    const title = "Blade Mail — Local email testing for developers"
    const image = "https://blademail.app/images/inbox.webp";

    return [
        { title: title },
        { name: "description", content: description },
        { name: "twitter:domain", content: "blademail.app" },
        { name: "twitter:url", content: "https://blademail.app" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:author", content: "@bangnokia" },
        { name: "twitter:site", content: "@blademail_app" },
        { name: "twitter:image", content: image },
        { property: "og:url", content: "https://blademail.app" },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: image }
    ];
};

export const links: LinksFunction = () => {
    return [
        { rel: "icon", href: "/favicon.png", type: "image/png" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" }
    ];
};

export default function App() {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <Meta />
                <Links />
            </head>
            <body>
                <Outlet />
                <Footer />
                <ScrollRestoration />
                <Scripts />
                {(
                    <>
                        <script async src="https://www.googletagmanager.com/gtag/js?id=G-LPQD4C2DSN"></script>
                        <script dangerouslySetInnerHTML={{
                            __html: `
                                window.dataLayer = window.dataLayer || [];
                                function gtag(){dataLayer.push(arguments);}
                                gtag('js', new Date());
                                gtag('config', 'G-LPQD4C2DSN');
                            `
                        }}/>
                    </>
                )}
            </body>
        </html>
    );
}
