import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen } from "@/lib/phone-screen-apps";
import { appsTabs } from "@/lib/phone-tabs-apps";
import { appsChips } from "@/lib/phone-chips";

const host = document.getElementById("phone-scene");
if (host) {
  mountPhoneScene(
    host,
    {
      slides: [
        "phone/apps-slide-1.webp",
        "phone/apps-slide-2.webp",
        "phone/apps-slide-3.webp",
        "phone/apps-slide-4.webp",
        "phone/apps-slide-5.webp",
      ],
      paintScreen,
      tabs: appsTabs,
      chips: appsChips,
      smallTabs: 3,
    },
    () => host.remove(),
  );
}
