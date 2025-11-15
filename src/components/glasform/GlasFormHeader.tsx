import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { FileDown, Square } from "lucide-react";

export default function GlasFormHeader() {
  return (
    <header className="flex h-16 items-center gap-4 border-b bg-transparent px-4 md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Square className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">GlasForm</h1>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline">
          <FileDown className="mr-2 h-4 w-4" />
          Export DWG
        </Button>
        <Button variant="outline">
          <FileDown className="mr-2 h-4 w-4" />
          Export PDF
        </Button>
      </div>
    </header>
  );
}
