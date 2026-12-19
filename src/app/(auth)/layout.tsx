import { Logo } from "@/components/shared/logo";
import Image from "next/image";
import placeholderImages from '@/lib/placeholder-images.json';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const bgImage = placeholderImages.placeholderImages.find(p => p.id === "auth-background");

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      {bgImage && (
         <Image
            src={bgImage.imageUrl}
            alt={bgImage.description}
            fill
            className="object-cover opacity-20"
            data-ai-hint={bgImage.imageHint}
          />
      )}
      <div className="w-full max-w-md space-y-6 relative">
        <div className="flex justify-center">
            <Logo />
        </div>
        {children}
      </div>
    </div>
  );
}
