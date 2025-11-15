
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { DesignState, PartitionElement } from "./EditorLayout";

interface ThreeSceneProps {
  design: DesignState;
  onElementSelect: (id: string | null) => void;
  selectedElementId: string | null;
}

const ThreeScene = ({ design, onElementSelect, selectedElementId }: ThreeSceneProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();

  // Helper function to create text sprites
  const createTextSprite = (message: string, parameters: any = {}) => {
    const fontface = parameters.fontface || 'Arial';
    const fontsize = parameters.fontsize || 18;
    const borderThickness = parameters.borderThickness || 4;
    const borderColor = parameters.borderColor || { r:0, g:0, b:0, a:1.0 };
    const backgroundColor = parameters.backgroundColor || { r:255, g:255, b:255, a:1.0 };

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return new THREE.Sprite();

    context.font = `Bold ${fontsize}px ${fontface}`;
    const metrics = context.measureText(message);
    const textWidth = metrics.width;

    context.fillStyle   = `rgba(${backgroundColor.r}, ${backgroundColor.g}, ${backgroundColor.b}, ${backgroundColor.a})`;
    context.strokeStyle = `rgba(${borderColor.r}, ${borderColor.g}, ${borderColor.b}, ${borderColor.a})`;
    context.lineWidth = borderThickness;
    
    context.fillStyle = "rgba(0, 0, 0, 1.0)";
    context.fillText( message, borderThickness, fontsize + borderThickness);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;

    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(100, 50, 1.0);
    return sprite;
  };

  useEffect(() => {
    if (!mountRef.current || rendererRef.current) return;

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);
    sceneRef.current = scene;

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
      50,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      10000
    );
    camera.position.set(0, 150, 600);
    cameraRef.current = camera;

    // RENDERER
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // CONTROLS
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 100;
    controls.maxDistance = 2000;
    controls.maxPolarAngle = Math.PI / 2;

    // LIGHTS
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(200, 500, 300);
    scene.add(directionalLight);
    
    // RAYCASTER for selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    const onClick = (event: MouseEvent) => {
        if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;

        const rect = rendererRef.current.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        raycaster.setFromCamera(mouse, cameraRef.current);
        
        const intersects = raycaster.intersectObjects(scene.children, true);
        
        if (intersects.length > 0) {
            let selectedObj = intersects[0].object;
            while(selectedObj.parent && selectedObj.userData.id === undefined) {
                selectedObj = selectedObj.parent;
            }
            if(selectedObj.userData.id) {
                onElementSelect(selectedObj.userData.id);
            } else {
                onElementSelect(null);
            }
        } else {
            onElementSelect(null);
        }
    };
    renderer.domElement.addEventListener('click', onClick);

    // GRID
    const grid = new THREE.GridHelper(2000, 20, 0xcccccc, 0xcccccc);
    grid.material.opacity = 0.2;
    grid.material.transparent = true;
    scene.add(grid);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      if(rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      cameraRef.current.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    const currentMount = mountRef.current;
    const currentRenderer = rendererRef.current;

    return () => {
      window.removeEventListener("resize", handleResize);
      currentRenderer?.domElement.removeEventListener('click', onClick);
      if(currentMount && currentRenderer) {
        currentMount.removeChild(currentRenderer.domElement);
      }
      rendererRef.current?.dispose();
      rendererRef.current = undefined;
    };
  }, [onElementSelect]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clear previous objects
    const objectsToRemove = scene.children.filter((child: THREE.Object3D) => child.userData.isPartitionElement || child.userData.isDimension);
    objectsToRemove.forEach((child: THREE.Object3D) => scene.remove(child));

    const getGlassMaterial = () => {
      switch (design.glassType) {
        case "frosted":
          return new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transmission: 0.9,
            roughness: 0.3,
            thickness: 1.0,
            transparent: true,
          });
        case "tinted":
          return new THREE.MeshPhysicalMaterial({
            color: 0xaaaaaa,
            transmission: 0.8,
            roughness: 0.05,
            thickness: 1.0,
            transparent: true,
          });
        default: // transparent
          return new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transmission: 0.95,
            roughness: 0.05,
            thickness: 1.0,
            transparent: true,
          });
      }
    };
    const glassMaterial = getGlassMaterial();

    const selectionMaterial = new THREE.LineBasicMaterial({ color: 0x87ceeb });

    let currentX = -design.overallWidth / 2;

    design.elements.forEach((element: PartitionElement) => {
        const group = new THREE.Group();
        group.userData.id = element.id;
        group.userData.isPartitionElement = true;

        const glassPanelGeom = new THREE.BoxGeometry(element.width, element.height, 1);
        const glassPanel = new THREE.Mesh(glassPanelGeom, glassMaterial.clone());
        glassPanel.position.set(element.width / 2, element.height / 2, 0);
        group.add(glassPanel);
        
        // Add outline for selection
        if (element.id === selectedElementId) {
            const edges = new THREE.EdgesGeometry(glassPanelGeom);
            const line = new THREE.LineSegments(edges, selectionMaterial);
            line.renderOrder = 1; // render on top
            line.position.copy(glassPanel.position);
            group.add(line);
        }

        group.position.set(currentX, 0, 0);
        scene.add(group);
        currentX += element.width;
    });

    // Add dimensions
    const dimGroup = new THREE.Group();
    dimGroup.userData.isDimension = true;
    const dimMaterial = new THREE.LineBasicMaterial({ color: 0x333333 });
    const yOffset = -30;
    const xOffset = -20;
    const tickSize = 10;

    // Width dimension
    const widthLinePoints = [
      new THREE.Vector3(-design.overallWidth/2, yOffset, 0),
      new THREE.Vector3(design.overallWidth/2, yOffset, 0),
    ];
    const widthLineGeom = new THREE.BufferGeometry().setFromPoints(widthLinePoints);
    const widthLine = new THREE.Line(widthLineGeom, dimMaterial);
    dimGroup.add(widthLine);

    const widthTick1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-design.overallWidth/2, yOffset - tickSize/2, 0),
        new THREE.Vector3(-design.overallWidth/2, yOffset + tickSize/2, 0),
    ]), dimMaterial);
    dimGroup.add(widthTick1);

    const widthTick2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(design.overallWidth/2, yOffset - tickSize/2, 0),
        new THREE.Vector3(design.overallWidth/2, yOffset + tickSize/2, 0),
    ]), dimMaterial);
    dimGroup.add(widthTick2);
    
    const widthLabel = createTextSprite(`${design.overallWidth} cm`, { fontsize: 24 });
    widthLabel.position.set(0, yOffset - 30, 0);
    dimGroup.add(widthLabel);


    // Height dimension
    const heightLinePoints = [
        new THREE.Vector3(-design.overallWidth/2 + xOffset, 0, 0),
        new THREE.Vector3(-design.overallWidth/2 + xOffset, design.overallHeight, 0),
    ];
    const heightLineGeom = new THREE.BufferGeometry().setFromPoints(heightLinePoints);
    const heightLine = new THREE.Line(heightLineGeom, dimMaterial);
    dimGroup.add(heightLine);

    const heightTick1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-design.overallWidth/2 + xOffset - tickSize/2, 0, 0),
        new THREE.Vector3(-design.overallWidth/2 + xOffset + tickSize/2, 0, 0),
    ]), dimMaterial);
    dimGroup.add(heightTick1);
    
    const heightTick2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-design.overallWidth/2 + xOffset - tickSize/2, design.overallHeight, 0),
        new THREE.Vector3(-design.overallWidth/2 + xOffset + tickSize/2, design.overallHeight, 0),
    ]), dimMaterial);
    dimGroup.add(heightTick2);

    const heightLabel = createTextSprite(`${design.overallHeight} cm`, { fontsize: 24 });
    heightLabel.position.set(-design.overallWidth/2 + xOffset - 60, design.overallHeight/2, 0);
    dimGroup.add(heightLabel);
    
    scene.add(dimGroup);


  }, [design, selectedElementId]);

  return <div ref={mountRef} className="h-full w-full" />;
};

export default ThreeScene;

    