import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Epistli",
  description: "Offizielle Dokumente in klare Aufgaben umwandeln",
};

const FOUC_SCRIPT = `(function(){try{
  var t=localStorage.getItem('theme');
  var f=localStorage.getItem('fontSize');
  var sizes={S:14,M:16,L:18,XL:21};
  if(t==='dark')document.documentElement.classList.add('dark');
  if(f&&sizes[f])document.documentElement.style.fontSize=sizes[f]+'px';
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FOUC_SCRIPT }} />
      </head>
      <body className="bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
