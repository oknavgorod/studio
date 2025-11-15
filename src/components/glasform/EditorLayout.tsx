"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from "@/components/ui/sidebar";
import { useState } from "react";
import ControlPanel from "./ControlPanel";
import ThreeScene from "./ThreeScene";
import GlasFormHeader from "./GlasFormHeader";

// Define the types for our partition design
export type GlassType = "transparent" | "frosted" | "tinted";

export interface PartitionElement {
  id: string;
  type: "section" | "single-door" | "double-door";
  width: number;
  height: number;
  positionX: number;
}

export interface DesignState {
  elements: PartitionElement[];
  glassType: GlassType;
  profileColor: string;
  overallWidth: number;
  overallHeight: number;
}

export default function EditorLayout() {
  const [design, setDesign] = useState<DesignState>({
    elements: [
      {
        id: "initial-panel",
        type: "section",
        width: 200,
        height: 250,
        positionX: 0,
      },
    ],
    glassType: "transparent",
    profileColor: "#cccccc",
    overallWidth: 400,
    overallHeight: 250,
  });

  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    "initial-panel"
  );

  const addElement = (type: "section" | "single-door" | "double-door") => {
    setDesign((prev) => {
      const newElement: PartitionElement = {
        id: `el_${Date.now()}`,
        type,
        width: type.includes("door") ? 90 : 100,
        height: prev.overallHeight,
        positionX: prev.elements.reduce((acc, el) => acc + el.width, 0),
      };

      const newElements = [...prev.elements, newElement];
      const newTotalWidth = newElements.reduce((acc, el) => acc + el.width, 0);

      if (newTotalWidth > prev.overallWidth) {
        return {
          ...prev,
          elements: newElements,
          overallWidth: newTotalWidth,
        };
      }
      return { ...prev, elements: newElements };
    });
  };

  const updateElement = (id: string, newProps: Partial<PartitionElement>) => {
    setDesign((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === id ? { ...el, ...newProps } : el
      ),
    }));
  };
  
  const updateGlobalSettings = (newSettings: Partial<DesignState>) => {
    setDesign(prev => ({...prev, ...newSettings}));
  }

  const selectedElement = design.elements.find(
    (el) => el.id === selectedElementId
  );

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <ControlPanel
          addElement={addElement}
          updateElement={updateElement}
          updateGlobalSettings={updateGlobalSettings}
          design={design}
          selectedElement={selectedElement}
          setSelectedElementId={setSelectedElementId}
        />
      </Sidebar>
      <SidebarInset>
        <div className="flex h-full min-h-0 flex-col">
          <GlasFormHeader />
          <main className="flex-1 overflow-hidden relative bg-card rounded-lg m-4 shadow-inner">
            <ThreeScene design={design} onElementSelect={setSelectedElementId} selectedElementId={selectedElementId} />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
