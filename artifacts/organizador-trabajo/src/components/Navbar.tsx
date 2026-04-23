import { useLocation } from "wouter";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  titulo: string;
  subtitulo?: string;
}

export default function Navbar({ titulo, subtitulo }: Props) {
  const [, navigate] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 h-8 w-8"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2 min-w-0">
          <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-sm leading-tight truncate">{titulo}</p>
            {subtitulo && <p className="text-xs text-muted-foreground truncate">{subtitulo}</p>}
          </div>
        </div>
      </div>
    </header>
  );
}
