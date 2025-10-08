import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { IFCLoader } from "web-ifc-three/IFCLoader";

const IfcViewer = ({ url, height = 600 }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xeeeeee);

        const camera = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / height,
            0.1,
            1000
        );
        camera.position.set(10, 15, 20);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(container.clientWidth, height);
        container.appendChild(renderer.domElement);

        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(1, 1, 1).normalize();
        scene.add(light);

        const loader = new IFCLoader();
        // ✅ Corrected path (just folder, not file)
        loader.ifcManager.setWasmPath("../../../../wasm/");


        loader.loadAsync(url).then((model) => {
            scene.add(model);
        });

        const animate = () => {
            requestAnimationFrame(animate);
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            // 🧹 Clean up
            while (container.firstChild) {
                container.removeChild(container.firstChild);
            }
        };
    }, [url, height]);

    return <div ref={containerRef} style={{ height, width: "100%" }} />;
};

export default IfcViewer;
