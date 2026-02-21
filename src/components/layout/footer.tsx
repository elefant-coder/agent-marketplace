import Link from "next/link";
import { Github, Twitter } from "lucide-react";

const footerNavigation = {
  マーケットプレイス: [
    { name: "全てのエージェント", href: "/marketplace" },
    { name: "カテゴリ一覧", href: "/categories" },
    { name: "人気ランキング", href: "/ranking" },
    { name: "新着エージェント", href: "/marketplace?sort=newest" },
  ],
  出品者向け: [
    { name: "出品を始める", href: "/sell" },
    { name: "出品ガイド", href: "/docs/seller-guide" },
    { name: "料金プラン", href: "/pricing" },
    { name: "セラーダッシュボード", href: "/dashboard/seller" },
  ],
  サポート: [
    { name: "ヘルプセンター", href: "/help" },
    { name: "お問い合わせ", href: "/contact" },
    { name: "FAQ", href: "/faq" },
    { name: "APIドキュメント", href: "/docs/api" },
  ],
  会社情報: [
    { name: "運営会社", href: "/about" },
    { name: "利用規約", href: "/terms" },
    { name: "プライバシーポリシー", href: "/privacy" },
    { name: "特定商取引法に基づく表記", href: "/legal" },
  ],
};

const socialLinks = [
  {
    name: "Twitter",
    href: "https://twitter.com/agentmarketplace",
    icon: Twitter,
  },
  {
    name: "GitHub",
    href: "https://github.com/agentmarketplace",
    icon: Github,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container-wide py-12 md:py-16">
        {/* Main footer content */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {Object.entries(footerNavigation).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-foreground">
                {category}
              </h3>
              <ul className="mt-4 space-y-2">
                {items.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground hover:text-foreground interactive"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom section */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          {/* Logo and copyright */}
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-foreground interactive"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <span className="text-xs font-bold">A</span>
              </div>
              <span className="text-sm font-semibold">Agent Marketplace</span>
            </Link>
            <span className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Agent Marketplace. All rights
              reserved.
            </span>
          </div>

          {/* Social links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground interactive"
                aria-label={item.name}
              >
                <item.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        {/* Newsletter subscription - optional */}
        <div className="mt-8 rounded-lg border border-border bg-background p-6 md:p-8">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">
                最新情報をお届けします
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                新着エージェント、お得なセール情報、役立つTipsをメールでお届けします。
              </p>
            </div>
            <div className="flex w-full max-w-sm gap-2">
              <input
                type="email"
                placeholder="メールアドレス"
                className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                className="h-10 px-4 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 interactive whitespace-nowrap"
              >
                登録する
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
