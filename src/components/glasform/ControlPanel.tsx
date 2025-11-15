"use client";

import type { DesignState, PartitionElement, GlassType } from "./EditorLayout";
import { SidebarContent } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  DoorOpen,
  RectangleHorizontal,
  Settings,
  SlidersHorizontal,
  Palette,
  Ruler,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Separator } from "../ui/separator";

interface ControlPanelProps {
  addElement: (type: "section" | "single-door" | "double-door") => void;
  updateElement: (id: string, newProps: Partial<PartitionElement>) => void;
  updateGlobalSettings: (newSettings: Partial<DesignState>) => void;
  design: DesignState;
  selectedElement: PartitionElement | undefined;
  setSelectedElementId: (id: string | null) => void;
}

export default function ControlPanel({
  addElement,
  updateElement,
  updateGlobalSettings,
  design,
  selectedElement,
  setSelectedElementId
}: ControlPanelProps) {

  const handleGlobalWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (!isNaN(value)) {
      updateGlobalSettings({ overallWidth: value });
    }
  };
  
  const handleGlobalHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (!isNaN(value)) {
      updateGlobalSettings({ overallHeight: value });
    }
  };

  const handleElementWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedElement) {
        const value = Number(e.target.value);
        if (!isNaN(value)) {
            updateElement(selectedElement.id, { width: value });
        }
    }
  };

  const handleElementHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedElement) {
        const value = Number(e.target.value);
        if (!isNaN(value)) {
            updateElement(selectedElement.id, { height: value });
        }
    }
  };


  return (
    <SidebarContent className="p-0">
      <Tabs defaultValue="elements" className="flex h-full flex-col">
        <div className="p-2">
            <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="elements">
                <RectangleHorizontal className="h-4 w-4" />
                <span className="ml-2">Elements</span>
            </TabsTrigger>
            <TabsTrigger value="properties">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="ml-2">Properties</span>
            </TabsTrigger>
            <TabsTrigger value="settings">
                <Settings className="h-4 w-4" />
                <span className="ml-2">Global</span>
            </TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="elements" className="flex-1 overflow-y-auto p-4 mt-0">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Add to Design</h3>
            <Button className="w-full justify-start" variant="secondary" onClick={() => addElement("section")}>
              <RectangleHorizontal className="mr-2" /> Add Glass Section
            </Button>
            <Button className="w-full justify-start" variant="secondary" onClick={() => addElement("single-door")}>
              <DoorOpen className="mr-2" /> Add Single Door
            </Button>
            <Button className="w-full justify-start" variant="secondary" onClick={() => addElement("double-door")}>
              <DoorOpen className="mr-2" /> Add Double Door
            </Button>
            <Separator />
             <h3 className="font-semibold text-lg">Hardware</h3>
             <Button className="w-full justify-start" variant="secondary" disabled>
                <div className="w-4 h-4 mr-2 border rounded-full border-current" /> Add Hinge
            </Button>
             <Button className="w-full justify-start" variant="secondary" disabled>
                <div className="w-4 h-4 mr-2 border rounded border-current flex items-center justify-center"><div className="w-1 h-1 rounded-full bg-current"/></div> Add Lock
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="properties" className="flex-1 overflow-y-auto p-4 mt-0">
          <Card className="bg-transparent border-none shadow-none">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Element Properties</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {selectedElement ? (
                <div className="space-y-4">
                    <div>
                    <Label htmlFor="element-id">Selected Element</Label>
                    <Input id="element-id" value={selectedElement.id} readOnly disabled />
                    </div>
                    <div>
                    <Label htmlFor="element-width">Width (cm)</Label>
                    <Input id="element-width" type="number" value={selectedElement.width} onChange={handleElementWidthChange} />
                    </div>
                    <div>
                    <Label htmlFor="element-height">Height (cm)</Label>
                    <Input id="element-height" type="number" value={selectedElement.height} onChange={handleElementHeightChange} />
                    </div>
                </div>
                ) : (
                <div className="text-center text-muted-foreground py-10">
                    Select an element in the 3D view to see its properties.
                </div>
                )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="flex-1 overflow-y-auto p-4 mt-0">
            <div className="space-y-6">
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center"><Ruler className="mr-2 h-5 w-5"/>Dimensions</h3>
                    <div>
                        <Label htmlFor="overall-width">Overall Width (cm)</Label>
                        <Input id="overall-width" type="number" value={design.overallWidth} onChange={handleGlobalWidthChange} />
                    </div>
                    <div>
                        <Label htmlFor="overall-height">Overall Height (cm)</Label>
                        <Input id="overall-height" type="number" value={design.overallHeight} onChange={handleGlobalHeightChange} />
                    </div>
                </div>
                <Separator />
                <div className="space-y-4">
                     <h3 className="font-semibold text-lg flex items-center"><Palette className="mr-2 h-5 w-5"/>Appearance</h3>
                    <div>
                        <Label>Glass Type</Label>
                        <Select value={design.glassType} onValueChange={(value: GlassType) => updateGlobalSettings({ glassType: value })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select glass type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="transparent">Transparent</SelectItem>
                            <SelectItem value="frosted">Frosted</SelectItem>
                            <SelectItem value="tinted">Tinted</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>Profile Color</Label>
                         <Select value={design.profileColor} onValueChange={(value: string) => updateGlobalSettings({ profileColor: value })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select profile color" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="#cccccc">Silver</SelectItem>
                            <SelectItem value="#333333">Black</SelectItem>
                            <SelectItem value="#ffffff">White</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>
        </TabsContent>
      </Tabs>
    </SidebarContent>
  );
}
