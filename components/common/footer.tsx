import { Brain, Mail, X } from "lucide-react";
import Link from "next/link";
import { siGithub } from "simple-icons/icons";
import { Suspense } from "react";
import { connection } from "next/server";

async function CurrentYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

const Footer = () => {
  const footerLinks = {
    Product: [
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/pricing" },
      { label: "API", href: "/api-docs" },
    ],
    Company: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
    ],
    Legal: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Security", href: "/security" },
    ],
    Support: [
      { label: "Help Center", href: "/help" },
      { label: "Contact Us", href: "/contact" },
      { label: "Status", href: "/status" },
    ],
  };

  const socialLinks = [
    {
      icon: (
        <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d={siGithub.path} />
        </svg>
      ),
      href: "https://github.com",
      label: "GitHub",
    },
    {
      icon: <X className="h-5 w-5" />,
      href: "https://x.com",
      label: "X",
    },
    {
      icon: <Mail className="h-5 w-5" />,
      href: "mailto:support@docuai.com",
      label: "Email",
    },
  ];

  return (
    <footer className="border-t bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold">DocuAI</span>
            </div>

            <p className="text-gray-600 mb-6 max-w-md">
              AI-powered document analysis for teams. Upload, analyze, and
              collaborate on documents with your organization.
            </p>

            {/* Social Links */}
            <div className="flex gap-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.label === "Email" ? undefined : "_blank"}
                  rel={
                    link.label === "Email" ? undefined : "noopener noreferrer"
                  }
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={link.label}
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold text-lg mb-4">{category}</h3>

              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-600 mb-4 md:mb-0">
            ©{" "}
            <Suspense fallback="2026">
              <CurrentYear />
            </Suspense>{" "}
            DocuAI. All rights reserved.
          </div>

          <div className="flex gap-6 text-sm text-gray-600">
            <Link href="/privacy" className="hover:text-gray-900">
              Privacy Policy
            </Link>

            <Link href="/terms" className="hover:text-gray-900">
              Terms of Service
            </Link>

            <Link href="/cookies" className="hover:text-gray-900">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
