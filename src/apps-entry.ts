import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen } from "@/lib/phone-screen-apps";
import { appsTabs } from "@/lib/phone-tabs-apps";
import { appsChips } from "@/lib/phone-chips";

const host = document.getElementById("phone-scene");
if (host) {
  mountPhoneScene(
    host,
    {
      slides: Array.from({ length: 10 }, (_, i) => `phone/apps-slide-${i + 1}.webp`),
      paintScreen,
      tabs: appsTabs,
      chips: appsChips,
      smallTabs: 3,
    },
    () => host.remove(),
  );
}
