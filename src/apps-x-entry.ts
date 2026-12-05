import { mountXScene } from "@/lib/x-scene";

const host = document.getElementById("x-scene");
if (host) mountXScene(host, () => host.parentElement?.remove(), "img/elevex-x-3d.webp?v=4");
